import { useState, useEffect } from 'react';
import { okrAPI, goalAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const OKRs = () => {
  const [okrs, setOkrs] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    objective: '',
    keyResults: ['', '', ''],
    goalId: '',
  });

  useEffect(() => {
    fetchOKRs();
    fetchGoals();
  }, []);

  const fetchOKRs = async () => {
    try {
      const response = await okrAPI.getAll();
      setOkrs(response.data);
    } catch (error) {
      toast.error('Failed to fetch OKRs');
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await goalAPI.getAll();
      setGoals(response.data);
    } catch (error) {
      toast.error('Failed to fetch goals');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await okrAPI.create({
        ...formData,
        keyResults: formData.keyResults.filter(kr => kr.trim() !== '').map(kr => ({ description: kr, progress: 0 })),
      });
      toast.success('OKR created successfully!');
      setOpen(false);
      fetchOKRs();
      setFormData({ objective: '', keyResults: ['', '', ''], goalId: '' });
    } catch (error) {
      toast.error('Failed to create OKR');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await okrAPI.delete(id);
      toast.success('OKR deleted');
      fetchOKRs();
    } catch (error) {
      toast.error('Failed to delete OKR');
    }
  };

  const updateKeyResultProgress = async (okrId: string, krIndex: number, progress: number) => {
    try {
      const okr = okrs.find(o => o._id === okrId);
      const updatedKeyResults = [...okr.keyResults];
      updatedKeyResults[krIndex].progress = progress;
      await okrAPI.update(okrId, { keyResults: updatedKeyResults });
      toast.success('Progress updated');
      fetchOKRs();
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">OKRs (Objectives & Key Results)</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add OKR</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create OKR</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Objective</Label>
                <Input value={formData.objective} onChange={(e) => setFormData({ ...formData, objective: e.target.value })} required />
              </div>
              <div>
                <Label>Link to Goal (Optional)</Label>
                <Select value={formData.goalId} onValueChange={(v) => setFormData({ ...formData, goalId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select goal" /></SelectTrigger>
                  <SelectContent>
                    {goals.map(goal => (
                      <SelectItem key={goal._id} value={goal._id}>{goal.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {[0, 1, 2].map(i => (
                <div key={i}>
                  <Label>Key Result {i + 1}</Label>
                  <Input 
                    value={formData.keyResults[i]} 
                    onChange={(e) => {
                      const newKRs = [...formData.keyResults];
                      newKRs[i] = e.target.value;
                      setFormData({ ...formData, keyResults: newKRs });
                    }} 
                  />
                </div>
              ))}
              <Button type="submit" className="w-full">Create OKR</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {okrs.map((okr) => {
          const avgProgress = okr.keyResults.reduce((sum: number, kr: any) => sum + kr.progress, 0) / okr.keyResults.length;
          return (
            <Card key={okr._id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl">{okr.objective}</h3>
                    {okr.goalId && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Linked to: {goals.find(g => g._id === okr.goalId)?.title}
                      </p>
                    )}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(okr._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Overall Progress</span>
                      <span>{avgProgress.toFixed(0)}%</span>
                    </div>
                    <Progress value={avgProgress} />
                  </div>
                  
                  <div className="space-y-3 mt-4">
                    <h4 className="font-semibold">Key Results:</h4>
                    {okr.keyResults.map((kr: any, idx: number) => (
                      <div key={idx} className="pl-4 border-l-2 border-primary">
                        <p className="text-sm font-medium mb-2">{kr.description}</p>
                        <div className="flex items-center gap-2">
                          <Progress value={kr.progress} className="flex-1" />
                          <span className="text-sm w-12">{kr.progress}%</span>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" variant="outline" onClick={() => updateKeyResultProgress(okr._id, idx, Math.max(0, kr.progress - 10))}>
                            -10%
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateKeyResultProgress(okr._id, idx, Math.min(100, kr.progress + 10))}>
                            +10%
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default OKRs;

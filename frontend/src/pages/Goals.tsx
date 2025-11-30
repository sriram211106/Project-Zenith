import { useState, useEffect } from 'react';
import { goalAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const Goals = () => {
  const [goals, setGoals] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetDate: '',
    progress: 0,
  });

  useEffect(() => {
    fetchGoals();
  }, []);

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
      await goalAPI.create(formData);
      toast.success('Goal created successfully!');
      setOpen(false);
      fetchGoals();
      setFormData({ title: '', description: '', targetDate: '', progress: 0 });
    } catch (error) {
      toast.error('Failed to create goal');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await goalAPI.delete(id);
      toast.success('Goal deleted');
      fetchGoals();
    } catch (error) {
      toast.error('Failed to delete goal');
    }
  };

  const handleProgressUpdate = async (id: string, progress: number) => {
    try {
      await goalAPI.update(id, { progress });
      toast.success('Progress updated');
      fetchGoals();
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">SMART Goals</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Goal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create SMART Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
              </div>
              <div>
                <Label>Target Date</Label>
                <Input type="date" value={formData.targetDate} onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })} required />
              </div>
              <Button type="submit" className="w-full">Create Goal</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => (
          <Card key={goal._id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-start">
                <span>{goal.title}</span>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(goal._id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{goal.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} />
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" onClick={() => handleProgressUpdate(goal._id, Math.max(0, goal.progress - 10))}>
                    -10%
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleProgressUpdate(goal._id, Math.min(100, goal.progress + 10))}>
                    +10%
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Target: {new Date(goal.targetDate).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Goals;

import { useState, useEffect } from 'react';
import { taskAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { Plus, Clock, Pencil } from 'lucide-react';
import EditTaskDialog from '@/components/EditTaskDialog';

const Dashboard = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'due-date',
    priority: 'medium',
    dueDate: '',
    startTime: '',
    endTime: '',
    estimatedHours: '',
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await taskAPI.getAll();
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to fetch tasks');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await taskAPI.create(formData);
      toast.success('Task created successfully!');
      setOpen(false);
      fetchTasks();
      setFormData({ title: '', type: 'due-date', priority: 'medium', dueDate: '', startTime: '', endTime: '', estimatedHours: '' });
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const urgentTasks = tasks
    .filter((t) => {
      if (t.type !== 'due-date' || t.status === 'done') return false;
      const daysUntilDue = (new Date(t.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return daysUntilDue <= 7 && daysUntilDue >= 0;
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const thisWeekTasks = tasks.filter((t) => t.type === 'fixed-slot' && t.status !== 'done');

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Daily Command Center</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Task</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed-slot">Fixed Slot</SelectItem>
                    <SelectItem value="due-date">Due Date</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Priority</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {formData.type === 'due-date' && (
                <>
                  <div>
                    <Label>Due Date</Label>
                    <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Estimated Hours</Label>
                    <Input type="number" value={formData.estimatedHours} onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })} />
                  </div>
                </>
              )}
              {formData.type === 'fixed-slot' && (
                <>
                  <div>
                    <Label>Start Time</Label>
                    <Input type="datetime-local" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} required />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input type="datetime-local" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} required />
                  </div>
                </>
              )}
              <Button type="submit" className="w-full">Create Task</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Urgent Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {urgentTasks.length === 0 ? (
              <p className="text-muted-foreground">No urgent tasks</p>
            ) : (
              urgentTasks.map((task) => {
                const daysRemaining = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                const hoursRemaining = task.estimatedHours ? task.estimatedHours : null;
                
                return (
                  <div key={task._id} className="p-3 bg-red-50 rounded-md border border-red-200 flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Due: {new Date(task.dueDate).toLocaleDateString()} ({daysRemaining} day{daysRemaining !== 1 ? 's' : ''})
                        {hoursRemaining && ` | Hours remaining: ${hoursRemaining}`}
                      </p>
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="sm" variant="ghost" onClick={() => setEditingTask(task)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit task</TooltipContent>
                    </Tooltip>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              This Week's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {thisWeekTasks.length === 0 ? (
              <p className="text-muted-foreground">No scheduled tasks</p>
            ) : (
              thisWeekTasks.map((task) => (
                <div key={task._id} className="p-3 bg-sky-50 rounded-md border border-sky-200 flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {task.startTime && task.endTime 
                        ? `${new Date(task.startTime).toLocaleString()} - ${new Date(task.endTime).toLocaleTimeString()}`
                        : 'No time set'}
                    </p>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="ghost" onClick={() => setEditingTask(task)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit task</TooltipContent>
                  </Tooltip>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {editingTask && (
        <EditTaskDialog
          task={editingTask}
          open={!!editingTask}
          onOpenChange={(open) => !open && setEditingTask(null)}
          onSuccess={fetchTasks}
        />
      )}
    </div>
  );
};

export default Dashboard;
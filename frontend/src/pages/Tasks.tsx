import { useState, useEffect } from 'react';
import { taskAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { Trash2, CheckCircle, Pencil, Clock } from 'lucide-react';
import EditTaskDialog from '@/components/EditTaskDialog';
import FixTimeSlotDialog from '@/components/FixTimeSlotDialog';

const Tasks = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('dueDate');
  const [editingTask, setEditingTask] = useState<any>(null);
  const [fixingTimeSlot, setFixingTimeSlot] = useState<any>(null);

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

  const handleDelete = async (id: string) => {
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleComplete = async (task: any) => {
    try {
      await taskAPI.update(task._id, { status: task.status === 'done' ? 'todo' : 'done' });
      toast.success('Task updated');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const filteredTasks = tasks
    .filter((t) => filter === 'all' || t.type === filter || t.priority === filter)
    .sort((a, b) => {
      if (sort === 'dueDate') return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (sort === 'priority') {
        const priority = { high: 3, medium: 2, low: 1 };
        return priority[b.priority as keyof typeof priority] - priority[a.priority as keyof typeof priority];
      }
      return 0;
    });

  const getPriorityColor = (priority: string) => {
    if (priority === 'high') return 'bg-red-100 border-red-300';
    if (priority === 'medium') return 'bg-yellow-100 border-yellow-300';
    return 'bg-green-100 border-green-300';
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">All Tasks</h1>

      <div className="flex gap-4 mb-6">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tasks</SelectItem>
            <SelectItem value="fixed-slot">Fixed Slot</SelectItem>
            <SelectItem value="due-date">Due Date</SelectItem>
            <SelectItem value="high">High Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="low">Low Priority</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dueDate">Due Date</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filteredTasks.map((task) => {
          const daysRemaining = task.dueDate 
            ? Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
            : null;
          const hoursRemaining = task.estimatedHours ? task.estimatedHours : null;

          return (
            <Card key={task._id} className={`p-4 ${getPriorityColor(task.priority)}`}>
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <h3 className={`font-semibold ${task.status === 'done' ? 'line-through' : ''}`}>
                    {task.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Type: {task.type} | Priority: {task.priority}
                    {task.dueDate && ` | Due: ${new Date(task.dueDate).toLocaleDateString()}`}
                    {daysRemaining !== null && ` (${daysRemaining} day${daysRemaining !== 1 ? 's' : ''})`}
                    {hoursRemaining && ` | Hours remaining: ${hoursRemaining}`}
                    {task.startTime && task.endTime && ` | ${new Date(task.startTime).toLocaleString()} - ${new Date(task.endTime).toLocaleTimeString()}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  {task.type === 'due-date' && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="sm" variant="outline" onClick={() => setFixingTimeSlot(task)}>
                          <Clock className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Fix time slot</TooltipContent>
                    </Tooltip>
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" onClick={() => setEditingTask(task)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit task</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" onClick={() => handleComplete(task)}>
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {task.status === 'done' ? 'Mark as incomplete' : 'Mark as complete'}
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(task._id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Delete task</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {editingTask && (
        <EditTaskDialog
          task={editingTask}
          open={!!editingTask}
          onOpenChange={(open) => !open && setEditingTask(null)}
          onSuccess={fetchTasks}
        />
      )}

      {fixingTimeSlot && (
        <FixTimeSlotDialog
          task={fixingTimeSlot}
          open={!!fixingTimeSlot}
          onOpenChange={(open) => !open && setFixingTimeSlot(null)}
          onSuccess={fetchTasks}
        />
      )}
    </div>
  );
};

export default Tasks;
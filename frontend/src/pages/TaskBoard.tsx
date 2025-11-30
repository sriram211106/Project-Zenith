import { useState, useEffect } from 'react';
import { taskAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { Pencil } from 'lucide-react';
import EditTaskDialog from '@/components/EditTaskDialog';

const TaskBoard = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [editingTask, setEditingTask] = useState<any>(null);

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

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await taskAPI.update(taskId, { status: newStatus });
      toast.success('Task moved!');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-red-50 border-red-200' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-yellow-50 border-yellow-200' },
    { id: 'done', title: 'Done', color: 'bg-green-50 border-green-200' },
  ];

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Task Board (Kanban)</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {columns.map((column) => (
          <Card key={column.id}>
            <CardHeader>
              <CardTitle>{column.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {tasks
                .filter((t) => t.status === column.id)
                .map((task) => (
                  <div
                    key={task._id}
                    className={`p-4 rounded-lg border-2 ${column.color} cursor-pointer`}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('taskId', task._id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const taskId = e.dataTransfer.getData('taskId');
                      if (taskId !== task._id) {
                        handleStatusChange(taskId, column.id);
                      }
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{task.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {task.type} | {task.priority} priority
                        </p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTask(task);
                            }}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit task</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                ))}
              {tasks.filter((t) => t.status === column.id).length === 0 && (
                <div
                  className="p-8 border-2 border-dashed rounded-lg text-center text-muted-foreground"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const taskId = e.dataTransfer.getData('taskId');
                    handleStatusChange(taskId, column.id);
                  }}
                >
                  Drop tasks here
                </div>
              )}
            </CardContent>
          </Card>
        ))}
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

export default TaskBoard;
import { useState, useEffect } from 'react';
import { taskAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { CheckCircle, Pencil } from 'lucide-react';
import EditTaskDialog from '@/components/EditTaskDialog';

const CalendarPage = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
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

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) => {
      const taskDate = new Date(task.startTime || task.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });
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

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: startingDayOfWeek }, (_, i) => i);

  const selectedDateTasks = getTasksForDate(selectedDate);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Calendar View</h1>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}>
                ←
              </button>
              <span>{currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}>
                →
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center font-semibold text-sm p-2">
                  {day}
                </div>
              ))}
              {blanks.map((i) => (
                <div key={`blank-${i}`} className="p-2" />
              ))}
              {days.map((day) => {
                const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
                const dayTasks = getTasksForDate(date);
                const isSelected = date.toDateString() === selectedDate.toDateString();
                
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(date)}
                    className={`p-2 rounded-lg border text-center hover:bg-sky-50 ${
                      isSelected ? 'bg-primary text-white' : dayTasks.length > 0 ? 'bg-sky-100' : ''
                    }`}
                  >
                    <div className="font-medium">{day}</div>
                    {dayTasks.length > 0 && (
                      <div className="text-xs mt-1">{dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {selectedDateTasks.length === 0 ? (
              <p className="text-muted-foreground">No tasks for this day</p>
            ) : (
              selectedDateTasks.map((task) => (
                <div key={task._id} className="p-3 bg-sky-50 rounded-md border flex justify-between items-start">
                  <div className="flex-1">
                    <p className={`font-medium ${task.status === 'done' ? 'line-through' : ''}`}>
                      {task.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {task.startTime && task.endTime
                        ? `${new Date(task.startTime).toLocaleTimeString()} - ${new Date(task.endTime).toLocaleTimeString()}`
                        : 'No time set'}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="sm" variant="ghost" onClick={() => setEditingTask(task)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit task</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="sm" variant="ghost" onClick={() => handleComplete(task)}>
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {task.status === 'done' ? 'Mark as incomplete' : 'Mark as complete'}
                      </TooltipContent>
                    </Tooltip>
                  </div>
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

export default CalendarPage;
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { taskAPI } from '@/lib/api';
import { toast } from 'sonner';

interface FixTimeSlotDialogProps {
  task: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const FixTimeSlotDialog = ({ task, open, onOpenChange, onSuccess }: FixTimeSlotDialogProps) => {
  const [formData, setFormData] = useState({
    title: '',
    startTime: '',
    endTime: '',
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: `${task.title} - Work Session`,
        startTime: '',
        endTime: '',
      });
    }
  }, [task, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dueDate = new Date(task.dueDate);
    const endTime = new Date(formData.endTime);

    if (endTime > dueDate) {
      toast.error('Time slot must be before the due date');
      return;
    }

    try {
      await taskAPI.create({
        title: formData.title,
        type: 'fixed-slot',
        priority: task.priority,
        startTime: formData.startTime,
        endTime: formData.endTime,
        linkedDueDateTask: task._id,
      });
      toast.success('Time slot fixed successfully!');
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error('Failed to create time slot');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Fix Time Slot for "{task.title}"</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Title</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div>
            <Label>Start Time</Label>
            <Input
              type="datetime-local"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              max={task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : undefined}
              required
            />
          </div>
          <div>
            <Label>End Time</Label>
            <Input
              type="datetime-local"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              max={task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : undefined}
              required
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Due date: {new Date(task.dueDate).toLocaleString()}
          </p>
          <Button type="submit" className="w-full">Create Time Slot</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default FixTimeSlotDialog;

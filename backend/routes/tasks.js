import express from 'express';
import Task from '../models/Task.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, userId: req.userId });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existingTask = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!existingTask) return res.status(404).json({ message: 'Task not found' });

    const updates = req.body;
    if (!('startTime' in updates)) updates.startTime = existingTask.startTime;
    if (!('endTime' in updates)) updates.endTime = existingTask.endTime;
    if (!('linkedDueDateTask' in updates)) updates.linkedDueDateTask = existingTask.linkedDueDateTask;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true }
    );

    if (task.linkedDueDateTask && task.startTime && task.endTime) {
      const dueDateTask = await Task.findById(task.linkedDueDateTask);
      if (dueDateTask && typeof dueDateTask.estimatedHours === 'number') {
        const duration =
          (new Date(task.endTime) - new Date(task.startTime)) / (1000 * 60 * 60);

        if (existingTask.status !== task.status) {
          if (task.status === 'done') {
            dueDateTask.estimatedHours = Math.max(
              0,
              dueDateTask.estimatedHours - duration
            );
          } else if (existingTask.status === 'done' && task.status !== 'done') {
            dueDateTask.estimatedHours += duration;
          }
          await dueDateTask.save();
        }
      }
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.patch('/:id/complete', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const newStatus = req.body.status;

    if (task.linkedDueDateTask && task.startTime && task.endTime) {
      const dueDateTask = await Task.findById(task.linkedDueDateTask);
      if (dueDateTask && typeof dueDateTask.estimatedHours === 'number') {
        const duration =
          (new Date(task.endTime) - new Date(task.startTime)) / (1000 * 60 * 60);

        if (task.status !== newStatus) {
          if (newStatus === 'done') {
            dueDateTask.estimatedHours = Math.max(
              0,
              dueDateTask.estimatedHours - duration
            );
          } else if (task.status === 'done' && newStatus !== 'done') {
            dueDateTask.estimatedHours += duration;
          }
          await dueDateTask.save();
        }
      }
    }

    task.status = newStatus;
    await task.save();

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

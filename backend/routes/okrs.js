import express from 'express';
import OKR from '../models/OKR.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const okrs = await OKR.find({ userId: req.userId }).populate('goalId').sort({ createdAt: -1 });
    res.json(okrs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const okr = await OKR.create({ ...req.body, userId: req.userId });
    res.status(201).json(okr);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const okr = await OKR.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    res.json(okr);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await OKR.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'OKR deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
    
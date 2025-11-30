import mongoose from 'mongoose';

const okrSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  objective: { type: String, required: true },
  goalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal' },
  keyResults: [{
    description: String,
    progress: { type: Number, default: 0, min: 0, max: 100 },
  }],
}, { timestamps: true });

export default mongoose.model('OKR', okrSchema);

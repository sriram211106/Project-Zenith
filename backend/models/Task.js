import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['fixed-slot', 'due-date'], required: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
        
  dueDate: { type: Date },
  estimatedHours: { type: Number },
 
  startTime: { type: Date },
  endTime: { type: Date },
  
  linkedDueDateTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
}, { timestamps: true });


export default mongoose.model('Task', taskSchema);

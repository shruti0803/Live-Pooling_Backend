import mongoose from "mongoose";
const QuestionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: [String],         // ["A", "B", "C", "D"]
  correctOption: Number,     // index of options array
  timer: Number,             // in seconds
  isActive: { type: Boolean, default: true }, 
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Question", QuestionSchema);

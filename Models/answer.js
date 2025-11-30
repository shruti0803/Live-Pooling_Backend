import mongoose from "mongoose";

const AnswerSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",     // 🔥 REAL reference
    required: true
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",    // 🔥 REAL reference
    required: true
  },
  selectedOption: {
    type: Number,
    required: true
  },
  answeredAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Answer", AnswerSchema);

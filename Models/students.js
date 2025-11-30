import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  sessionId: { type: String, unique: true, default: () => crypto.randomUUID() },
isActive: { type: Boolean, default: true },
});

export default mongoose.model("Student", studentSchema);

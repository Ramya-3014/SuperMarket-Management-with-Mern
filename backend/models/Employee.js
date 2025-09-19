import mongoose from "mongoose";
const EmployeeSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String,
  salary: Number,
  joinedAt: { type: Date, default: Date.now }
});
export default mongoose.models.Employee || mongoose.model("Employee", EmployeeSchema);

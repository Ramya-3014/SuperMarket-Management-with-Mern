import Employee from "../models/Employee.js";
export const listEmployees = async (req,res) => {
  try { const emps = await Employee.find().sort({ createdAt: -1 }); res.json({ employees: emps }); }
  catch(err){ res.status(500).json({ message: "Server error" }); }
};
export const createEmployee = async (req,res)=>{ try{ const e = new Employee(req.body); await e.save(); res.status(201).json({ employee: e }); }catch(err){res.status(500).json({message:"Server error"});} };
export const updateEmployee = async (req,res)=>{ try{ const e=await Employee.findByIdAndUpdate(req.params.id, req.body, {new:true}); if(!e) return res.status(404).json({message:"Not found"}); res.json({employee:e}); }catch(err){res.status(500).json({message:"Server error"});} };
export const deleteEmployee = async (req,res)=>{ try{ await Employee.findByIdAndDelete(req.params.id); res.json({message:"Deleted"}); }catch(err){res.status(500).json({message:"Server error"});} };

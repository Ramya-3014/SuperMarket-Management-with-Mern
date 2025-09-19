// backend/scripts/createAdmin.js
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const MONGO = process.env.MONGO_URI || "mongodb://localhost:27017/your-db-name";

async function run() {
  await mongoose.connect(MONGO);
  const email = "admin@supermarket.com";
  const existing = await User.findOne({ email });
  if (existing) {
    console.log("Admin already exists:", existing.email);
    process.exit(0);
  }
  const hashed = await bcrypt.hash("Admin@123", 10); // change password as needed
  const u = new User({
    name: "Admin",
    email,
    password: hashed,
    role: "admin"
  });
  await u.save();
  console.log("Created admin:", email, "password: Admin@123");
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });

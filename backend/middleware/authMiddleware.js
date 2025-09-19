import jwt from "jsonwebtoken";
import User from "../models/User.js"; // adjust path if different
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "mysecretkey";

export const authMiddleware = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ message: "No token provided" });

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid token" });
    }

    try {
      const user = await User.findById(decoded.id || decoded._id).select("-password");
      if (user) {
        req.user = user;
      } else {
        req.user = { id: decoded.id || decoded._id, role: decoded.role || decoded?.user?.role };
      }
    } catch (err) {
      req.user = { id: decoded.id || decoded._id, role: decoded.role || decoded?.user?.role };
    }

    next();
  } catch (err) {
    console.error("authMiddleware error:", err);
    return res.status(500).json({ message: "Auth error" });
  }
};

export const adminMiddleware = (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const role = (user.role || "").toString().toLowerCase();
    if (role !== "admin") return res.status(403).json({ message: "Admin access required" });
    next();
  } catch (err) {
    console.error("adminMiddleware error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export default { authMiddleware, adminMiddleware };

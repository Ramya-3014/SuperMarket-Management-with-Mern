export default function isAdmin(req, res, next) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    if ((user.role || "").toLowerCase() !== "admin") return res.status(403).json({ message: "Admin required" });
    next();
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
}

const jwt = require("jsonwebtoken");
const { get } = require("../config/database");

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await get("SELECT id, username, email, role, status FROM users WHERE id = ?", [decoded.userId]);
    
    if (!user || user.status !== "active") {
      return res.status(403).json({ error: "User not found or inactive" });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Invalid or expired token" });
  }
};

module.exports = { authenticateToken };

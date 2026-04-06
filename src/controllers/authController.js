const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { get, run } = require("../config/database");

const register = async (req, res) => {
  try {
    const { username, email, password, role = "viewer" } = req.body;
    
    const existingUser = await get("SELECT * FROM users WHERE username = ? OR email = ?", [username, email]);
    if (existingUser) {
      return res.status(400).json({ error: "Username or email already exists" });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await run(
      "INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
      [username, email, hashedPassword, role, "active"]
    );
    
    const token = jwt.sign({ userId: result.id }, process.env.JWT_SECRET, { expiresIn: "24h" });
    
    res.status(201).json({
      message: "User registered successfully",
      token,
      user: { id: result.id, username, email, role }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await get("SELECT * FROM users WHERE username = ?", [username]);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    if (user.status !== "active") {
      return res.status(403).json({ error: "Account is inactive" });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "24h" });
    
    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { register, login };

const { query, get, run } = require("../config/database");

const getAllUsers = async (req, res) => {
  try {
    const users = await query("SELECT id, username, email, role, status, created_at FROM users");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await get("SELECT id, username, email, role, status, created_at FROM users WHERE id = ?", 
      [req.params.id]);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { username, email, role, status } = req.body;
    const userId = req.params.id;
    
    const existing = await get("SELECT * FROM users WHERE id = ?", [userId]);
    if (!existing) {
      return res.status(404).json({ error: "User not found" });
    }
    
    await run(
      "UPDATE users SET username = ?, email = ?, role = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [username || existing.username, email || existing.email, role || existing.role, status || existing.status, userId]
    );
    
    const updated = await get("SELECT id, username, email, role, status, created_at FROM users WHERE id = ?", [userId]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (userId == req.user.id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }
    
    const existing = await get("SELECT * FROM users WHERE id = ?", [userId]);
    if (!existing) {
      return res.status(404).json({ error: "User not found" });
    }
    
    await run("DELETE FROM users WHERE id = ?", [userId]);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const userId = req.params.id;
    
    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({ error: "Status must be active or inactive" });
    }
    
    await run("UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [status, userId]);
    res.json({ message: "User status updated to " + status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, updateUserStatus };

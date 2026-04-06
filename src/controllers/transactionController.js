const { query, run, get } = require("../config/database");

const createTransaction = async (req, res) => {
  try {
    const { amount, type, category, description, date } = req.body;
    const userId = req.user.id;
    
    const result = await run(
      "INSERT INTO transactions (user_id, amount, type, category, description, date) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, amount, type, category, description, date]
    );
    
    const transaction = await get("SELECT * FROM transactions WHERE id = ?", [result.id]);
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTransactions = async (req, res) => {
  try {
    const { startDate, endDate, category, type, limit = 100, offset = 0 } = req.query;
    let sql = "SELECT * FROM transactions WHERE user_id = ?";
    const params = [req.user.id];
    
    if (startDate) {
      sql += " AND date >= ?";
      params.push(startDate);
    }
    if (endDate) {
      sql += " AND date <= ?";
      params.push(endDate);
    }
    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }
    if (type) {
      sql += " AND type = ?";
      params.push(type);
    }
    
    sql += " ORDER BY date DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));
    
    const transactions = await query(sql, params);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTransactionById = async (req, res) => {
  try {
    const transaction = await get("SELECT * FROM transactions WHERE id = ? AND user_id = ?", 
      [req.params.id, req.user.id]);
    
    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const { amount, type, category, description, date } = req.body;
    const transactionId = req.params.id;
    
    const existing = await get("SELECT * FROM transactions WHERE id = ? AND user_id = ?", 
      [transactionId, req.user.id]);
    
    if (!existing) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    
    await run(
      "UPDATE transactions SET amount = ?, type = ?, category = ?, description = ?, date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [amount, type, category, description, date, transactionId]
    );
    
    const updated = await get("SELECT * FROM transactions WHERE id = ?", [transactionId]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const transactionId = req.params.id;
    
    const existing = await get("SELECT * FROM transactions WHERE id = ? AND user_id = ?", 
      [transactionId, req.user.id]);
    
    if (!existing) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    
    await run("DELETE FROM transactions WHERE id = ?", [transactionId]);
    res.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createTransaction, getTransactions, getTransactionById, updateTransaction, deleteTransaction };

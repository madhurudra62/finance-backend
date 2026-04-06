const { query, get } = require("../config/database");

const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const totals = await get(
      "SELECT SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income, SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense FROM transactions WHERE user_id = ?",
      [userId]
    );
    
    const totalIncome = totals.total_income || 0;
    const totalExpense = totals.total_expense || 0;
    const netBalance = totalIncome - totalExpense;
    
    const categoryTotals = await query(
      "SELECT category, type, SUM(amount) as total FROM transactions WHERE user_id = ? GROUP BY category, type ORDER BY total DESC",
      [userId]
    );
    
    const recentTransactions = await query(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC LIMIT 10",
      [userId]
    );
    
    const monthlyTrends = await query(
      "SELECT strftime('%Y-%m', date) as month, SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income, SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense FROM transactions WHERE user_id = ? GROUP BY strftime('%Y-%m', date) ORDER BY month DESC LIMIT 6",
      [userId]
    );
    
    res.json({
      summary: {
        total_income: totalIncome,
        total_expense: totalExpense,
        net_balance: netBalance,
        total_transactions: recentTransactions.length
      },
      category_totals: categoryTotals,
      recent_transactions: recentTransactions,
      monthly_trends: monthlyTrends
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getMonthlyOverview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;
    
    let sql = "SELECT date, type, SUM(amount) as daily_total FROM transactions WHERE user_id = ?";
    let params = [userId];
    
    if (year && month) {
      sql += " AND strftime('%Y', date) = ? AND strftime('%m', date) = ?";
      params.push(year, month.padStart(2, "0"));
    }
    
    sql += " GROUP BY date, type ORDER BY date DESC";
    
    const data = await query(sql, params);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getDashboardSummary, getMonthlyOverview };

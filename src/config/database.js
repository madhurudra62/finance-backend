const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const bcrypt = require("bcryptjs");

const dbPath = path.resolve(__dirname, "../../finance.db");
const db = new sqlite3.Database(dbPath);

const initDatabase = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ("viewer", "analyst", "admin")),
      status TEXT DEFAULT "active" CHECK(status IN ("active", "inactive")),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      type TEXT NOT NULL CHECK(type IN ("income", "expense")),
      category TEXT NOT NULL,
      description TEXT,
      date DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.get("SELECT * FROM users WHERE username = ?", ["admin"], async (err, user) => {
    if (!user) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      db.run(
        "INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
        ["admin", "admin@finance.com", hashedPassword, "admin", "active"]
      );
    }
  });

  db.get("SELECT * FROM users WHERE username = ?", ["viewer1"], async (err, user) => {
    if (!user) {
      const hashedPassword = await bcrypt.hash("viewer123", 10);
      db.run(
        "INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
        ["viewer1", "viewer@finance.com", hashedPassword, "viewer", "active"]
      );
    }
  });

  db.get("SELECT * FROM users WHERE username = ?", ["analyst1"], async (err, user) => {
    if (!user) {
      const hashedPassword = await bcrypt.hash("analyst123", 10);
      db.run(
        "INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
        ["analyst1", "analyst@finance.com", hashedPassword, "analyst", "active"]
      );
    }
  });

  console.log("Database initialized successfully");
};

const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      resolve(rows);
    });
  });
};

const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      resolve(row);
    });
  });
};

const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

module.exports = { db, initDatabase, query, get, run };

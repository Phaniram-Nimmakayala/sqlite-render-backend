const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// SQLite path (Render persistent disk compatible)
const DB_PATH = path.join(__dirname, "database.db");

// Database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.log("DB Error:", err);
    } else {
        console.log("Connected to SQLite database");
    }
});

// Create table
db.run(`
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    msg TEXT
)
`);

// Insert API
app.post("/insert", (req, res) => {
    const { name, msg } = req.body;
    db.run(
        "INSERT INTO messages (name, msg) VALUES (?, ?)",
        [name, msg],
        function (err) {
            if (err) return res.json({ success: false });
            res.json({ success: true });
        }
    );
});

// Fetch API
app.get("/fetch", (req, res) => {
    db.all("SELECT * FROM messages ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.json([]);
        res.json(rows);
    });
});

// Start server
app.listen(PORT, () => {
    console.log("Server running on port", PORT);
});

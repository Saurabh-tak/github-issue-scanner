const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "../database.sqlite"));

db.prepare(
  `
  CREATE TABLE IF NOT EXISTS issues (
    id INTEGER PRIMARY KEY,
    repo TEXT,
    title TEXT,
    body TEXT,
    html_url TEXT,
    created_at TEXT
  )
`
).run();

module.exports = db;

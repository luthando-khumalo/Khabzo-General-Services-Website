"use strict";
/* Database layer. Uses Node's built-in SQLite (no install needed). */

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

function openDatabase(file) {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL,
      payload TEXT NOT NULL
    );
  `);

  const insert = db.prepare(
    "INSERT INTO submissions (reference, kind, name, email, created_at, payload) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const select = db.prepare(
    "SELECT reference, kind, name, email, created_at, payload FROM submissions ORDER BY id DESC LIMIT ?"
  );

  return {
    save({ reference, kind, name, email, createdAt, payload }) {
      insert.run(reference, kind, name, email, createdAt, JSON.stringify(payload));
    },
    list(limit = 50) {
      return select.all(limit).map((row) => ({ ...row, payload: JSON.parse(row.payload) }));
    },
    close() {
      db.close();
    }
  };
}

module.exports = { openDatabase };

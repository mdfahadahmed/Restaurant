import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// Resolve the SQLite file location. Lives under ./data which is gitignored.
const dbPath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "reservations.db");

// Ensure the parent directory exists before opening the connection.
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// Reuse a single connection across hot reloads in dev (Next.js re-imports modules).
const globalForDb = globalThis as unknown as { __db?: DatabaseSync };

function createConnection(): DatabaseSync {
  // node:sqlite is a built-in (Node 22.5+); no native module to compile.
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");

  // Schema bootstrap — runs on first import, no separate migration step.
  db.exec(`
    CREATE TABLE IF NOT EXISTS reservations (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL,
      phone       TEXT,
      party_size  INTEGER NOT NULL,
      date        TEXT NOT NULL,
      time        TEXT NOT NULL,
      notes       TEXT,
      status      TEXT NOT NULL DEFAULT 'pending',
      created_at  TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reservations_date ON reservations (date);
    CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations (status);
  `);

  return db;
}

export const db = globalForDb.__db ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__db = db;
}

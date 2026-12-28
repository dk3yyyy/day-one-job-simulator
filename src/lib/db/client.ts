import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

export type AppDb = BetterSQLite3Database<typeof schema>;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  role_family TEXT NOT NULL,
  origin TEXT NOT NULL DEFAULT 'seed',
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  scenario_id TEXT NOT NULL REFERENCES scenarios(id),
  state TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS sessions_scenario_idx ON sessions(scenario_id);
`;

const globalForDb = globalThis as unknown as {
  __dayoneDb?: AppDb;
  __dayoneSqlite?: Database.Database;
};

export function dbFilePath(): string {
  return process.env.DATABASE_PATH || path.join(process.cwd(), "data", "app.db");
}

/** Opens (once per process) the SQLite database and makes sure the tables exist. */
export function getDb(): AppDb {
  if (globalForDb.__dayoneDb && globalForDb.__dayoneSqlite?.open) {
    return globalForDb.__dayoneDb;
  }
  const file = dbFilePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(SCHEMA_SQL);
  const db = drizzle(sqlite, { schema });
  globalForDb.__dayoneSqlite = sqlite;
  globalForDb.__dayoneDb = db;
  return db;
}

/** Close + forget the cached handle (used by tests and the seed script). */
export function closeDb(): void {
  try {
    globalForDb.__dayoneSqlite?.close();
  } catch {
    // already closed
  }
  globalForDb.__dayoneSqlite = undefined;
  globalForDb.__dayoneDb = undefined;
}

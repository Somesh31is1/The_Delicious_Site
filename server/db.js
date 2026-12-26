import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { videos } from "../src/catalog.js";

export function transaction(db, fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
export function database(file = process.env.DB_PATH || ".data/kitchen.sqlite") {
  if (file !== ":memory:")
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL",
  );
  transaction(db, () => {
    if (db.prepare("PRAGMA user_version").get().user_version === 0) {
      db.exec(`
 CREATE TABLE recipes(
 id TEXT PRIMARY KEY, content TEXT NOT NULL CHECK(json_valid(content)),
 CHECK(json_extract(content,'$.seconds')>180));
 CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, password TEXT NOT NULL);
 CREATE TABLE sessions(token TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, expires INTEGER NOT NULL);
 CREATE INDEX session_expiry ON sessions(expires);
 CREATE TABLE saved(owner INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, recipe TEXT NOT NULL REFERENCES recipes ON DELETE CASCADE, PRIMARY KEY(owner,recipe));
 PRAGMA user_version=1;`);
      const insert = db.prepare("INSERT INTO recipes VALUES (?,?)");
      for (const v of videos) insert.run(v.id, JSON.stringify(v));
    }
  });
  return db;
}
export function catalog(db) {
  return db
    .prepare("SELECT content FROM recipes")
    .all()
    .map((row) => JSON.parse(row.content))
    .sort(
      (a, b) => (b.views ?? -1) - (a.views ?? -1) || a.position - b.position,
    );
}

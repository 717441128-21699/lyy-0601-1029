import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'club.db');
const dataDir = path.join(process.cwd(), 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function runMigrations() {
  const migrationDir = path.join(process.cwd(), 'migrations');
  const migrationFiles = fs.readdirSync(migrationDir).sort();

  const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='migrations'").get();
  if (!tableExists) {
    db.exec('CREATE TABLE migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, filename VARCHAR(255) UNIQUE, applied_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
  }

  for (const file of migrationFiles) {
    const migrationRecord = db.prepare('SELECT id FROM migrations WHERE filename = ?').get(file);
    if (!migrationRecord) {
      const sql = fs.readFileSync(path.join(migrationDir, file), 'utf-8');
      db.exec(sql);
      db.prepare('INSERT INTO migrations (filename) VALUES (?)').run(file);
      console.log(`Applied migration: ${file}`);
    }
  }
}

runMigrations();

export default db;

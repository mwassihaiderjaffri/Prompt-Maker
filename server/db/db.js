import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const dbPath = isVercel
  ? '/tmp/voiceprompt.db'
  : path.resolve(__dirname, '../voiceprompt.db');

const schemaPath = path.resolve(__dirname, './schema.sql');

sqlite3.verbose();

export const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initDatabase();
  }
});

function initDatabase() {
  try {
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema, (err) => {
      if (err) {
        console.error('Failed to run schema initialization:', err.message);
      } else {
        console.log('Database tables initialized successfully.');
        // Migrate conversions table columns if missing
        db.all("PRAGMA table_info(conversions)", (pragmaErr, rows) => {
          if (!pragmaErr && Array.isArray(rows)) {
            const colNames = rows.map((r) => r.name);
            if (!colNames.includes('user_id')) {
              db.run("ALTER TABLE conversions ADD COLUMN user_id TEXT");
            }
            if (!colNames.includes('session_id')) {
              db.run("ALTER TABLE conversions ADD COLUMN session_id TEXT");
            }
            if (!colNames.includes('classifier_mode')) {
              db.run("ALTER TABLE conversions ADD COLUMN classifier_mode TEXT DEFAULT 'STRUCTURED_ARCHITECT'");
            }
            if (!colNames.includes('tokens_used')) {
              db.run("ALTER TABLE conversions ADD COLUMN tokens_used INTEGER DEFAULT 0");
            }
          }
        });
      }
    });
  } catch (schemaErr) {
    console.error('Error reading schema file:', schemaErr.message);
  }
}

export function queryAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function queryGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export function queryRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

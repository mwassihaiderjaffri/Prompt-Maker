import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createClient } from '@libsql/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isTurso = Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL.trim());
const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

const dbPath = isVercel
  ? '/tmp/voiceprompt.db'
  : path.resolve(__dirname, '../voiceprompt.db');

const schemaPath = path.resolve(__dirname, './schema.sql');

// LibSQL / Turso Cloud SQLite Client
let libsqlClient = null;
if (isTurso) {
  console.log('Connecting to Turso Cloud SQLite database:', process.env.TURSO_DATABASE_URL);
  libsqlClient = createClient({
    url: process.env.TURSO_DATABASE_URL.trim(),
    authToken: process.env.TURSO_AUTH_TOKEN ? process.env.TURSO_AUTH_TOKEN.trim() : undefined,
  });
  initTursoDatabase();
}

// Local SQLite Client
export let db = null;
if (!isTurso) {
  sqlite3.verbose();
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Failed to connect to local SQLite database:', err.message);
    } else {
      console.log('Connected to local SQLite database at:', dbPath);
      initLocalDatabase();
    }
  });
}

async function initTursoDatabase() {
  try {
    const schema = fs.readFileSync(schemaPath, 'utf8');
    const statements = schema
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const stmt of statements) {
      await libsqlClient.execute(stmt);
    }
    console.log('Turso cloud database tables initialized successfully.');
  } catch (err) {
    console.error('Turso schema initialization error:', err.message);
  }
}

function initLocalDatabase() {
  try {
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema, (err) => {
      if (err) {
        console.error('Failed to run local schema initialization:', err.message);
      } else {
        console.log('Local database tables initialized successfully.');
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

export async function queryAll(sql, params = []) {
  if (isTurso && libsqlClient) {
    const rs = await libsqlClient.execute({ sql, args: params });
    return rs.rows;
  }
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export async function queryGet(sql, params = []) {
  if (isTurso && libsqlClient) {
    const rs = await libsqlClient.execute({ sql, args: params });
    return rs.rows.length > 0 ? rs.rows[0] : null;
  }
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export async function queryRun(sql, params = []) {
  if (isTurso && libsqlClient) {
    const rs = await libsqlClient.execute({ sql, args: params });
    return {
      lastID: rs.lastInsertRowid !== undefined ? Number(rs.lastInsertRowid) : null,
      changes: rs.rowsAffected,
    };
  }
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

import bcrypt from 'bcryptjs';
import { queryGet, queryRun, db } from '../db/db.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const username = process.argv[2] || process.env.ADMIN_USERNAME || 'admin';
const rawPassword = process.argv[3] || 'admin123';

async function seedAdmin() {
  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(rawPassword, salt);
    const existing = await queryGet('SELECT * FROM admin_users WHERE username = ?', [username]);

    const id = existing ? existing.id : 'admin_' + Date.now();

    if (existing) {
      await queryRun('UPDATE admin_users SET password_hash = ? WHERE username = ?', [passwordHash, username]);
      console.log(`Updated admin user '${username}' with new password hash.`);
    } else {
      await queryRun('INSERT INTO admin_users (id, username, password_hash) VALUES (?, ?, ?)', [id, username, passwordHash]);
      console.log(`Created admin user '${username}' successfully.`);
    }
  } catch (err) {
    console.error('Error seeding admin user:', err.message);
  } finally {
    db.close();
  }
}

seedAdmin();

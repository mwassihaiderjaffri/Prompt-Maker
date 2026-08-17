import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { queryGet, queryAll, queryRun } from '../db/db.js';
import { authenticateToken } from '../middleware/auth.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'jaffri_prompter_super_secret_jwt_key_2026';

// Helper to sanitize user object
function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
}

// POST /api/auth/register
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = await queryGet('SELECT * FROM users WHERE LOWER(email) = ?', [trimmedEmail]);
    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email address already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const id = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    const createdAt = new Date().toISOString();

    await queryRun(
      `INSERT INTO users (id, name, email, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, 'user', ?)`,
      [id, trimmedName, trimmedEmail, passwordHash, createdAt]
    );

    const newUser = {
      id,
      name: trimmedName,
      email: trimmedEmail,
      role: 'user',
      created_at: createdAt,
    };

    const token = jwt.sign(
      { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: newUser,
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Failed to create user account' });
  }
});

// POST /api/auth/login
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const user = await queryGet('SELECT * FROM users WHERE LOWER(email) = ?', [trimmedEmail]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const cleanUser = sanitizeUser(user);
    const token = jwt.sign(
      { id: cleanUser.id, name: cleanUser.name, email: cleanUser.email, role: cleanUser.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.json({
      message: 'Logged in successfully',
      token,
      user: cleanUser,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Failed to authenticate user' });
  }
});

// GET /api/auth/me (JWT Protected)
router.get('/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await queryGet('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    return res.json({ user });
  } catch (err) {
    console.error('Fetch user error:', err);
    return res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

export default router;

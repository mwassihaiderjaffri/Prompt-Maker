import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import { queryGet, queryAll, queryRun } from '../db/db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'jaffri_prompter_super_secret_jwt_key_2026';

function maskKey(key) {
  if (!key || typeof key !== 'string' || !key.trim()) return '';
  const trimmed = key.trim();
  if (trimmed.length <= 12) return trimmed.slice(0, 4) + '...';
  return trimmed.slice(0, 8) + '...' + trimmed.slice(-4);
}

function updateEnvFile(updates) {
  const envPath = path.resolve(__dirname, '../../.env');
  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  for (const [key, val] of Object.entries(updates)) {
    if (val === undefined) continue;
    const regex = new RegExp(`^${key}=.*$`, 'm');
    if (regex.test(envContent)) {
      envContent = envContent.replace(regex, `${key}=${val}`);
    } else {
      envContent += `\n${key}=${val}`;
    }
  }

  fs.writeFileSync(envPath, envContent.trim() + '\n', 'utf8');
}

// POST /api/admin/login (Rate Limited)
router.post('/admin/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await queryGet('SELECT * FROM admin_users WHERE username = ?', [username]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      token,
      username: user.username,
      message: 'Admin login successful',
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Authentication failed due to server error' });
  }
});

// GET /api/admin/overview (JWT Protected)
router.get('/admin/overview', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const conversions = await queryAll(
      `SELECT id, original_transcript, generated_output, edited_output, language, created_at
       FROM conversions
       ORDER BY created_at DESC`
    );

    const users = await queryAll(
      `SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC`
    );

    // Compute per-user prompt counts and last active date
    const usersWithStats = users.map((u) => {
      const userConversions = conversions.filter((c) => c.user_id === u.id);
      const lastActive = userConversions.length > 0 ? userConversions[0].created_at : u.created_at;
      return {
        ...u,
        totalPrompts: userConversions.length,
        lastActive,
      };
    });

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const conversionsToday = conversions.filter((c) => {
      if (!c.created_at) return false;
      return c.created_at.startsWith(todayStr);
    }).length;

    const conversionsThisWeek = conversions.filter((c) => {
      if (!c.created_at) return false;
      return new Date(c.created_at) >= sevenDaysAgo;
    }).length;

    // Build 14-day histogram for activity chart
    const dailyStatsMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      dailyStatsMap[dateStr] = 0;
    }

    conversions.forEach((c) => {
      if (c.created_at) {
        const dateStr = c.created_at.split('T')[0];
        if (dailyStatsMap[dateStr] !== undefined) {
          dailyStatsMap[dateStr]++;
        }
      }
    });

    const dailyStats = Object.keys(dailyStatsMap).map((date) => ({
      date,
      count: dailyStatsMap[date],
    }));

    const mostRecentActivity = conversions.length > 0 ? conversions[0].created_at : null;

    const systemStatus = {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()),
      geminiKeyMasked: maskKey(process.env.GEMINI_API_KEY),
      openaiKeyMasked: maskKey(process.env.OPENAI_API_KEY),
      priorityOrder: process.env.AI_PROVIDER_PRIORITY || 'gemini,openai',
    };

    res.json({
      totalConversions: conversions.length,
      totalUsers: users.length,
      conversionsToday,
      conversionsThisWeek,
      dailyStats,
      mostRecentActivity,
      systemStatus,
      conversions,
      users: usersWithStats,
    });
  } catch (err) {
    console.error('Error fetching admin overview:', err);
    res.status(500).json({ error: 'Failed to retrieve admin overview log' });
  }
});

// GET /api/admin/users (JWT Protected) - User Directory
router.get('/admin/users', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const users = await queryAll(
      `SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC`
    );
    const conversions = await queryAll(`SELECT id, user_id, created_at FROM conversions`);

    const usersWithStats = users.map((u) => {
      const userConversions = conversions.filter((c) => c.user_id === u.id);
      const lastActive = userConversions.length > 0 ? userConversions[userConversions.length - 1].created_at : u.created_at;
      return {
        ...u,
        totalPrompts: userConversions.length,
        lastActive,
      };
    });

    return res.json({ users: usersWithStats });
  } catch (err) {
    console.error('Error fetching user directory:', err);
    res.status(500).json({ error: 'Failed to fetch user directory' });
  }
});

// GET /api/admin/users/:userId/conversions (JWT Protected) - Per-User History
router.get('/admin/users/:userId/conversions', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await queryGet('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [userId]);

    const conversions = await queryAll(
      `SELECT id, user_id, original_transcript, generated_output, edited_output, language, created_at
       FROM conversions
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    return res.json({
      user,
      conversions,
    });
  } catch (err) {
    console.error('Error fetching per-user conversions:', err);
    res.status(500).json({ error: 'Failed to fetch user conversions' });
  }
});

// PATCH /api/admin/users/:userId/role (JWT Protected)
router.patch('/admin/users/:userId/role', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!role || (role !== 'admin' && role !== 'user')) {
      return res.status(400).json({ error: 'Role must be either "admin" or "user"' });
    }

    const existing = await queryGet('SELECT * FROM users WHERE id = ?', [userId]);
    if (!existing) {
      return res.status(404).json({ error: 'User not found' });
    }

    await queryRun('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
    return res.json({ message: `User role updated to ${role} successfully`, userId, role });
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// DELETE /api/admin/users/:userId (JWT Protected) - Delete User Account
router.delete('/admin/users/:userId', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { userId } = req.params;
    const existing = await queryGet('SELECT * FROM users WHERE id = ?', [userId]);
    if (!existing) {
      return res.status(404).json({ error: 'User not found' });
    }

    await queryRun('DELETE FROM conversions WHERE user_id = ?', [userId]);
    await queryRun('DELETE FROM users WHERE id = ?', [userId]);

    return res.json({ message: 'User account and associated prompt history deleted successfully', userId });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user account' });
  }
});

// POST /api/admin/settings (JWT Protected) - Direct API key configuration
router.post('/admin/settings', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { geminiApiKey, openaiApiKey, priorityOrder } = req.body;

    const updates = {};

    if (geminiApiKey !== undefined) {
      process.env.GEMINI_API_KEY = geminiApiKey.trim();
      updates['GEMINI_API_KEY'] = geminiApiKey.trim();
    }

    if (openaiApiKey !== undefined) {
      process.env.OPENAI_API_KEY = openaiApiKey.trim();
      updates['OPENAI_API_KEY'] = openaiApiKey.trim();
    }

    if (priorityOrder !== undefined) {
      process.env.AI_PROVIDER_PRIORITY = priorityOrder.trim();
      updates['AI_PROVIDER_PRIORITY'] = priorityOrder.trim();
    }

    updateEnvFile(updates);

    return res.json({
      message: 'API Key configuration saved & updated successfully',
      systemStatus: {
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
        openaiConfigured: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()),
        geminiKeyMasked: maskKey(process.env.GEMINI_API_KEY),
        openaiKeyMasked: maskKey(process.env.OPENAI_API_KEY),
        priorityOrder: process.env.AI_PROVIDER_PRIORITY || 'gemini,openai',
      },
    });
  } catch (err) {
    console.error('Error updating settings:', err);
    res.status(500).json({ error: 'Failed to save API key configuration' });
  }
});

// DELETE /api/admin/conversions/:id (JWT Protected)
router.delete('/admin/conversions/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await queryGet('SELECT * FROM conversions WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Conversion entry not found' });
    }

    await queryRun('DELETE FROM conversions WHERE id = ?', [id]);
    res.json({ message: 'Conversion deleted successfully by admin', id });
  } catch (err) {
    console.error('Admin delete conversion error:', err);
    res.status(500).json({ error: 'Failed to delete conversion' });
  }
});

export default router;

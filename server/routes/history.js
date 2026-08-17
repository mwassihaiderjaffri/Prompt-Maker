import express from 'express';
import { queryAll, queryGet, queryRun } from '../db/db.js';

const router = express.Router();

// GET /api/history - List all conversions (most recent first)
router.get('/history', async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT id, original_transcript, generated_output, edited_output, language, created_at
       FROM conversions
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching history:', err);
    res.status(500).json({ error: 'Failed to fetch conversion history' });
  }
});

// PATCH /api/history/:id - Update edited_output for an entry
router.patch('/history/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { edited_output } = req.body;

    if (edited_output === undefined) {
      return res.status(400).json({ error: 'edited_output is required' });
    }

    const existing = await queryGet('SELECT * FROM conversions WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Conversion entry not found' });
    }

    await queryRun('UPDATE conversions SET edited_output = ? WHERE id = ?', [edited_output, id]);

    const updated = await queryGet('SELECT * FROM conversions WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    console.error('Error updating history entry:', err);
    res.status(500).json({ error: 'Failed to update conversion entry' });
  }
});

// DELETE /api/history/:id - Delete single entry
router.delete('/history/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await queryGet('SELECT * FROM conversions WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Conversion entry not found' });
    }

    await queryRun('DELETE FROM conversions WHERE id = ?', [id]);
    res.json({ message: 'Entry deleted successfully', id });
  } catch (err) {
    console.error('Error deleting history entry:', err);
    res.status(500).json({ error: 'Failed to delete conversion entry' });
  }
});

// DELETE /api/history - Clear all entries
router.delete('/history', async (req, res) => {
  try {
    await queryRun('DELETE FROM conversions');
    res.json({ message: 'All history entries cleared successfully' });
  } catch (err) {
    console.error('Error clearing history:', err);
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

export default router;

const express = require('express');
const { pool } = require('../db');
const { getRedisClient } = require('../cache');

const router = express.Router();

const CACHE_TTL = 60; // Durée du cache Redis en secondes

/**
 * GET /api/tasks
 * Lister toutes les tâches (avec cache Redis).
 */
router.get('/', async (_req, res) => {
  try {
    const redis = await getRedisClient();

    // Vérifier le cache
    const cached = await redis.get('tasks:all');
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const { rows } = await pool.query(
      'SELECT * FROM tasks ORDER BY created_at DESC'
    );

    // Mettre en cache
    await redis.setEx('tasks:all', CACHE_TTL, JSON.stringify(rows));

    res.json(rows);
  } catch (error) {
    console.error('GET /api/tasks error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/tasks/:id
 * Obtenir une tâche par son ID.
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(`GET /api/tasks/${req.params.id} error:`, error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/tasks
 * Créer une nouvelle tâche.
 */
router.post('/', async (req, res) => {
  try {
    const { title, description = '' } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { rows } = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title.trim(), description.trim()]
    );

    // Invalider le cache
    const redis = await getRedisClient();
    await redis.del('tasks:all');

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('POST /api/tasks error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/tasks/:id
 * Modifier une tâche existante.
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed } = req.body;

    const { rows } = await pool.query(
      `UPDATE tasks 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           completed = COALESCE($3, completed),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [title, description, completed, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Invalider le cache
    const redis = await getRedisClient();
    await redis.del('tasks:all');

    res.json(rows[0]);
  } catch (error) {
    console.error(`PUT /api/tasks/${req.params.id} error:`, error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/tasks/:id
 * Supprimer une tâche.
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'DELETE FROM tasks WHERE id = $1 RETURNING *',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Invalider le cache
    const redis = await getRedisClient();
    await redis.del('tasks:all');

    res.status(200).json({ message: 'Task deleted', task: rows[0] });
  } catch (error) {
    console.error(`DELETE /api/tasks/${req.params.id} error:`, error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

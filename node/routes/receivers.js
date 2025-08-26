const express = require('express');
const router = express.Router();

// GET all receivers
router.get('/', async (req, res) => {
    try {
        const [rows] = await req.db.query('SELECT * FROM receivers');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET one receiver
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await req.db.query('SELECT * FROM receivers WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Receiver not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST a new receiver
router.post('/', async (req, res) => {
    const { name, latitude, longitude } = req.body;
    try {
        const [result] = await req.db.query(
            'INSERT INTO receivers (name, latitude, longitude) VALUES (?, ?, ?)',
            [name, latitude, longitude]
        );
        res.status(201).json({ id: result.insertId, name, latitude, longitude });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT (update) a receiver
router.put('/:id', async (req, res) => {
    const { name, latitude, longitude } = req.body;
    try {
        const [result] = await req.db.query(
            'UPDATE receivers SET name = ?, latitude = ?, longitude = ? WHERE id = ?',
            [name, latitude, longitude, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Receiver not found' });
        res.json({ message: 'Receiver updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE a receiver
router.delete('/:id', async (req, res) => {
    const connection = await req.db.getConnection();
    try {
        await connection.beginTransaction();
        // First, delete associated LOBs
        await connection.query('DELETE FROM lobs WHERE receiver_id = ?', [req.params.id]);
        // Then, delete the receiver
        const [result] = await connection.query('DELETE FROM receivers WHERE id = ?', [req.params.id]);
        
        await connection.commit();

        if (result.affectedRows === 0) return res.status(404).json({ message: 'Receiver not found' });
        res.json({ message: 'Receiver and associated LOBs deleted successfully' });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ message: err.message });
    } finally {
        connection.release();
    }
});

module.exports = router;

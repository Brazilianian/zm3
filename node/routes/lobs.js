const express = require('express');
const router = express.Router();

// GET LOBs for a specific receiver
router.get('/receiver/:receiverId', async (req, res) => {
    try {
        const [rows] = await req.db.query('SELECT * FROM lobs WHERE receiver_id = ?', [req.params.receiverId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST a new LOB
router.post('/', async (req, res) => {
    const { receiverId, frequency, doa } = req.body;
    try {
        const [result] = await req.db.query(
            'INSERT INTO lobs (receiver_id, frequency, doa) VALUES (?, ?, ?)',
            [receiverId, frequency, doa]
        );
        const [newLob] = await req.db.query('SELECT * FROM lobs WHERE id = ?', [result.insertId]);
        res.status(201).json(newLob[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT (update) a LOB
router.put('/:id', async (req, res) => {
    const { frequency, doa } = req.body;
    try {
        const [result] = await req.db.query(
            'UPDATE lobs SET frequency = ?, doa = ? WHERE id = ?',
            [frequency, doa, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'LOB not found' });
        res.json({ message: 'LOB updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE a LOB
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await req.db.query('DELETE FROM lobs WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'LOB not found' });
        res.json({ message: 'LOB deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

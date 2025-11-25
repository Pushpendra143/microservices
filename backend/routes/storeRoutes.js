const express = require('express');
const router = express.Router();
const Store = require('../models/Store');

// Create Store
router.post('/', async (req, res) => {
    try {
        const { name, currency, userId } = req.body;
        const newStore = new Store({
            name,
            currency: currency || 'USD',
            owner: userId
        });
        await newStore.save();
        res.status(201).json(newStore);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get All Stores for a User
router.get('/', async (req, res) => {
    try {
        const { userId } = req.query;
        if (!userId) return res.status(400).json({ error: 'User ID required' });

        const stores = await Store.find({ owner: userId });
        res.json(stores);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Store
router.put('/:id', async (req, res) => {
    try {
        const { name, currency } = req.body;
        const updatedStore = await Store.findByIdAndUpdate(
            req.params.id,
            { name, currency },
            { new: true }
        );
        res.json(updatedStore);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

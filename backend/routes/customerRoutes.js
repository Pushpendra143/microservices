const express = require('express');
const router = express.Router();
const tenantMiddleware = require('../middleware/tenant');

router.use(tenantMiddleware);

// Add Customer
router.post('/add', async (req, res) => {
    try {
        const { Customer } = req.models;
        const { name, phone } = req.body;
        const newCustomer = new Customer({ name, phone });
        await newCustomer.save();
        res.status(201).json(newCustomer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get All Customers
router.get('/', async (req, res) => {
    try {
        const { Customer } = req.models;
        const { search } = req.query;

        let query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }
        const customers = await Customer.find(query);
        res.json(customers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Customer
router.put('/:id', async (req, res) => {
    try {
        const { Customer } = req.models;
        const { name, phone } = req.body;
        const updatedCustomer = await Customer.findByIdAndUpdate(
            req.params.id,
            { name, phone },
            { new: true }
        );
        res.json(updatedCustomer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const tenantMiddleware = require('../middleware/tenant');

router.use(tenantMiddleware);

// Create Bill
router.post('/', async (req, res) => {
    try {
        const { Bill, Product } = req.models;
        const { customerId, cartItems, totalAmount, date } = req.body;

        // Check stock first
        for (const item of cartItems) {
            const product = await Product.findById(item._id);
            if (!product || product.stock < item.quantity) {
                return res.status(400).json({ error: `Insufficient stock for ${product ? product.name : 'item'}` });
            }
        }

        // Deduct stock
        for (const item of cartItems) {
            await Product.findByIdAndUpdate(item._id, { $inc: { stock: -item.quantity } });
        }

        // Save Bill
        const newBill = new Bill({
            customer: customerId,
            items: cartItems.map(item => ({
                product: item._id,
                quantity: item.quantity,
                price: item.price
            })),
            totalAmount,
            date: date ? new Date(date) : Date.now()
        });

        await newBill.save();
        res.status(201).json(newBill);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

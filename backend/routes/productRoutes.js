const express = require('express');
const router = express.Router();
const tenantMiddleware = require('../middleware/tenant');

router.use(tenantMiddleware);

// Add Product
router.post('/add', async (req, res) => {
    try {
        const { Product } = req.models;
        const { name, price, stock } = req.body;
        const newProduct = new Product({ name, price, stock });
        await newProduct.save();
        res.status(201).json(newProduct);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get All Products
router.get('/', async (req, res) => {
    try {
        const { Product } = req.models;
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Increase Stock
router.post('/increase', async (req, res) => {
    try {
        const { Product } = req.models;
        const { productId, quantity } = req.body;
        const product = await Product.findByIdAndUpdate(
            productId,
            { $inc: { stock: quantity } },
            { new: true }
        );
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Decrease Stock
router.post('/decrease', async (req, res) => {
    try {
        const { Product } = req.models;
        const { productId, quantity } = req.body;
        const product = await Product.findById(productId);

        if (product.stock < quantity) {
            return res.status(400).json({ error: 'Insufficient stock' });
        }

        product.stock -= quantity;
        await product.save();
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

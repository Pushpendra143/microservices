const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pos_main', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
const productRoutes = require('./routes/productRoutes');
const customerRoutes = require('./routes/customerRoutes');
const billingRoutes = require('./routes/billingRoutes');
const authRoutes = require('./routes/authRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const storeRoutes = require('./routes/storeRoutes');

app.use('/products', productRoutes);
app.use('/customers', customerRoutes);
app.use('/billing', billingRoutes);
app.use('/auth', authRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/stores', storeRoutes);

app.get('/', (req, res) => {
    res.send('POS Backend is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

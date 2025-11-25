const mongoose = require('mongoose');
const { productSchema, customerSchema, billSchema } = require('../models/schemas');

let connectionCache = {};

const getTenantDB = async (storeId) => {
    if (!storeId) return null;

    // Check cache
    if (connectionCache[storeId]) {
        return connectionCache[storeId];
    }

    // Create new connection
    const dbName = `pos_store_${storeId}`;
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/pos_main';
    const tenantUri = uri.replace('pos_main', dbName).replace('?', `?authSource=admin&`); // Simple replacement, might need robust parsing for complex URIs

    // For local dev, just switching DB name in URI is enough usually: mongodb://localhost:27017/pos_store_123
    const dbUri = `mongodb://localhost:27017/${dbName}`;

    const conn = await mongoose.createConnection(dbUri).asPromise();

    // Register models on this connection
    conn.model('Product', productSchema);
    conn.model('Customer', customerSchema);
    conn.model('Bill', billSchema);

    connectionCache[storeId] = conn;
    return conn;
};

module.exports = { getTenantDB };

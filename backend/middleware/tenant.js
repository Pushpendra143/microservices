const { getTenantDB } = require('../utils/dbConnection');

const tenantMiddleware = async (req, res, next) => {
    try {
        // 1. Get Store ID from Header, Query, or Body
        const storeId = req.headers['x-store-id'] || req.query.storeId || req.body.storeId;

        if (!storeId) {
            return res.status(400).json({ error: 'Store ID is required for this operation' });
        }

        // 2. Get Database Connection
        const conn = await getTenantDB(storeId);
        if (!conn) {
            return res.status(500).json({ error: 'Failed to connect to store database' });
        }

        // 3. Attach Models to Request
        req.models = {
            Product: conn.model('Product'),
            Customer: conn.model('Customer'),
            Bill: conn.model('Bill')
        };

        next();
    } catch (err) {
        console.error('Tenant Middleware Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

module.exports = tenantMiddleware;

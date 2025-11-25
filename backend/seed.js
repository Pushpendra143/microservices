const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Store = require('./models/Store');
const { getTenantDB } = require('./utils/dbConnection');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pos_main');
        console.log('MongoDB Connected');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

const seedData = async () => {
    await connectDB();

    try {
        // 1. Create Admin User
        let user = await User.findOne({ username: 'admin' });
        if (!user) {
            user = new User({ username: 'admin', password: 'password' });
            await user.save();
            console.log('User "admin" created');
        } else {
            user.password = 'password';
            await user.save();
            console.log('User "admin" password reset to "password"');
        }

        // 2. Define Stores
        const storesData = [
            { name: 'Shopping Mall', currency: 'USD', type: 'mall' },
            { name: 'Sweet Shop', currency: 'INR', type: 'sweet' }
        ];

        for (const data of storesData) {
            let store = await Store.findOne({ name: data.name, owner: user._id });
            if (!store) {
                store = new Store({ name: data.name, currency: data.currency, owner: user._id });
                await store.save();
                console.log(`Store "${data.name}" created`);
            } else {
                console.log(`Store "${data.name}" exists`);
            }

            // Connect to Tenant DB
            const conn = await getTenantDB(store._id);
            const Product = conn.model('Product');
            const Customer = conn.model('Customer');
            const Bill = conn.model('Bill');

            // Clear existing data (optional, careful in prod)
            await Product.deleteMany({});
            await Customer.deleteMany({});
            await Bill.deleteMany({});

            // 3. Add Products
            let products = [];
            if (data.type === 'mall') {
                products = [
                    { name: 'T-Shirt', price: 20, stock: 100 },
                    { name: 'Jeans', price: 50, stock: 100 },
                    { name: 'Sneakers', price: 80, stock: 50 },
                    { name: 'Watch', price: 150, stock: 30 },
                    { name: 'Backpack', price: 40, stock: 60 }
                ];
            } else {
                products = [
                    { name: 'Ladoo', price: 10, stock: 500 },
                    { name: 'Barfi', price: 12, stock: 400 },
                    { name: 'Rasgulla', price: 8, stock: 600 },
                    { name: 'Samosa', price: 5, stock: 1000 },
                    { name: 'Jalebi', price: 6, stock: 800 }
                ];
            }

            const createdProducts = await Product.insertMany(products);
            console.log(`Added ${createdProducts.length} products to ${data.name}`);

            // 4. Add Customers
            const customers = [
                { name: 'Alice Smith', phone: '1234567890' },
                { name: 'Bob Jones', phone: '0987654321' },
                { name: 'Charlie Brown', phone: '1122334455' },
                { name: 'David Wilson', phone: '5566778899' },
                { name: 'Eva Green', phone: '6677889900' }
            ];
            const createdCustomers = await Customer.insertMany(customers);
            console.log(`Added ${createdCustomers.length} customers to ${data.name}`);

            // 5. Generate Bills (Last 5 Years)
            const bills = [];
            const startDate = new Date();
            startDate.setFullYear(startDate.getFullYear() - 5);
            const endDate = new Date();

            for (let i = 0; i < 500; i++) { // 500 random bills
                const randomDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
                const randomCustomer = createdCustomers[Math.floor(Math.random() * createdCustomers.length)];

                // Random items
                const numItems = Math.floor(Math.random() * 3) + 1;
                const billItems = [];
                let totalAmount = 0;

                for (let j = 0; j < numItems; j++) {
                    const randomProduct = createdProducts[Math.floor(Math.random() * createdProducts.length)];
                    const quantity = Math.floor(Math.random() * 3) + 1;
                    billItems.push({
                        product: randomProduct._id,
                        quantity,
                        price: randomProduct.price
                    });
                    totalAmount += quantity * randomProduct.price;
                }

                bills.push({
                    customer: randomCustomer._id,
                    items: billItems,
                    totalAmount,
                    date: randomDate
                });
            }

            await Bill.insertMany(bills);
            console.log(`Generated ${bills.length} bills for ${data.name}`);
        }

        console.log('Seeding Completed!');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();

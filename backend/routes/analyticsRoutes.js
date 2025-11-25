const express = require('express');
const router = express.Router();
const tenantMiddleware = require('../middleware/tenant');

router.use(tenantMiddleware);

router.get('/dashboard-data', async (req, res) => {
    try {
        const { Bill } = req.models;
        const { year, month } = req.query;

        const currentYear = new Date().getFullYear();
        const selectedYear = year ? parseInt(year) : currentYear;
        const selectedMonth = month ? parseInt(month) : null;

        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const startOfYear = new Date(today.getFullYear(), 0, 1);

        const getSales = async (startDate) => {
            const result = await Bill.aggregate([
                { $match: { date: { $gte: startDate } } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]);
            return result.length ? result[0].total : 0;
        };

        const [daily, weekly, monthlySales, yearly] = await Promise.all([
            getSales(startOfDay),
            getSales(startOfWeek),
            getSales(startOfMonth),
            getSales(startOfYear)
        ]);

        // Graph Data
        let graphData = [];
        let matchStage = {};

        if (selectedMonth !== null && !isNaN(selectedMonth)) {
            const startOfSelectedMonth = new Date(selectedYear, selectedMonth, 1);
            const endOfSelectedMonth = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
            matchStage.date = { $gte: startOfSelectedMonth, $lte: endOfSelectedMonth };

            graphData = await Bill.aggregate([
                { $match: matchStage },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                        sales: { $sum: "$totalAmount" }
                    }
                },
                { $sort: { _id: 1 } }
            ]);
        } else {
            const startOfSelectedYear = new Date(selectedYear, 0, 1);
            const endOfSelectedYear = new Date(selectedYear, 11, 31, 23, 59, 59);
            matchStage.date = { $gte: startOfSelectedYear, $lte: endOfSelectedYear };

            const monthlyData = await Bill.aggregate([
                { $match: matchStage },
                {
                    $group: {
                        _id: { $month: "$date" },
                        sales: { $sum: "$totalAmount" }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            graphData = monthNames.map((name, index) => {
                const found = monthlyData.find(d => d._id === index + 1);
                return { date: name, sales: found ? found.sales : 0 };
            });
        }

        res.json({
            sales: { daily, weekly, monthly: monthlySales, yearly },
            graphData: graphData.map(d => ({ date: d._id || d.date, sales: d.sales }))
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

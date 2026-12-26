
const express = require('express');
const app = express();
const db = require('./db');

app.use(express.json());
app.use(express.static(__dirname));

// Home page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// Get Products
app.get('/products', (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: 'Database Error'
            });
        }

        res.json(results);
    });
});

// Place Order
app.post('/place-order', (req, res) => {

    const { customer_name, address, phone, total_price } = req.body;

    if (!customer_name || !address || !phone ||
        !Number.isFinite(Number(total_price)) ||
        Number(total_price) <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order details'
        });
    }

    const sql = `
        INSERT INTO orders
        (customer_name, address, phone, total_price)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [customer_name, address, phone, total_price],
        (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).json({
                    success: false,
                    message: 'Database Error'
                });
            }

            res.json({
                success: true,
                orderId: result.insertId
            });
        }
    );
});

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

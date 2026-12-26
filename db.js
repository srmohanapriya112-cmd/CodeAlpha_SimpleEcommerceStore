require('dotenv').config();

const mysql = require('mysql2');

// A pool reconnects by itself if MySQL drops a connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Needed to log in to MySQL 8+ without TLS; Railway's private network is already encrypted
    allowPublicKeyRetrieval: true
});

// Create the tables and starter products if they are missing
async function setupDatabase() {
    const sql = db.promise();

    await sql.query(`
        CREATE TABLE IF NOT EXISTS products (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            price DECIMAL(10, 2) NOT NULL
        )
    `);

    await sql.query(`
        CREATE TABLE IF NOT EXISTS orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            customer_name VARCHAR(255) NOT NULL,
            address TEXT NOT NULL,
            phone VARCHAR(50) NOT NULL,
            total_price DECIMAL(10, 2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    const [[{ count }]] = await sql.query('SELECT COUNT(*) AS count FROM products');

    if (count === 0) {
        await sql.query('INSERT INTO products (name, price) VALUES ?', [[
            ['Wireless Headphones', 1499],
            ['Smart Watch', 2499],
            ['Backpack', 899],
            ['Running Shoes', 1999]
        ]]);
    }
}

// MySQL may still be starting, so keep trying
function connect() {
    setupDatabase()
        .then(() => console.log('Database Connected Successfully!'))
        .catch((err) => {
            console.log('Database Connection Failed:', err.message || err.code);
            setTimeout(connect, 5000);
        });
}

connect();

module.exports = db;

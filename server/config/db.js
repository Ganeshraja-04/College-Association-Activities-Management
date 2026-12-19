const mysql = require("mysql2/promise");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "ganez",
    database: process.env.DB_NAME || "department_association_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log("MySQL Connected Successfully");
        connection.release();
    } catch (error) {
        console.error("Database Connection Failed:", error.message);
    }
}

testConnection();

module.exports = pool;

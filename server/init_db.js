const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "ganez",
      multipleStatements: true,
    });

    console.log("Connected to MySQL Server.");

    const schemaPath = path.join(__dirname, "../database/schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");

    console.log("Executing schema.sql...");
    await connection.query(sql);

    console.log("Database initialized successfully!");
    await connection.end();
  } catch (err) {
    console.error("Database initialization error:", err.message);
  }
}

initDB();

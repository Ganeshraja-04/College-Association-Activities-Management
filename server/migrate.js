const mysql = require("mysql2/promise");
require("dotenv").config();

async function migrate() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "ganez",
      database: process.env.DB_NAME || "department_association_db",
    });

    console.log("Connected to MySQL for migration.");

    // Check existing columns in users table
    const [columns] = await connection.query("SHOW COLUMNS FROM users");
    const columnNames = columns.map((col) => col.Field);

    console.log("Existing columns in users table:", columnNames);

    if (!columnNames.includes("roll_number")) {
      console.log("Adding roll_number column...");
      await connection.query(
        "ALTER TABLE users ADD COLUMN roll_number VARCHAR(50) NULL AFTER name"
      );
    }

    if (!columnNames.includes("status")) {
      console.log("Adding status column...");
      await connection.query(
        "ALTER TABLE users ADD COLUMN status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED' AFTER role"
      );
    }

    if (!columnNames.includes("position")) {
      console.log("Adding position column...");
      await connection.query(
        "ALTER TABLE users ADD COLUMN position VARCHAR(80) NULL AFTER status"
      );
    }

    // Set existing seed users to APPROVED status
    await connection.query("UPDATE users SET status = 'APPROVED' WHERE status IS NULL OR status = ''");

    // Check existing columns in events table
    const [eventCols] = await connection.query("SHOW COLUMNS FROM events");
    const eventColumnNames = eventCols.map((col) => col.Field);

    console.log("Existing columns in events table:", eventColumnNames);

    if (!eventColumnNames.includes("event_category")) {
      console.log("Adding event_category column to events table...");
      await connection.query(
        "ALTER TABLE events ADD COLUMN event_category ENUM('MAJOR', 'MINOR') NULL AFTER title"
      );
    }

    if (!eventColumnNames.includes("event_type")) {
      console.log("Adding event_type column to events table...");
      await connection.query(
        "ALTER TABLE events ADD COLUMN event_type VARCHAR(50) NULL AFTER event_category"
      );
    }

    console.log("Migration completed successfully!");
    await connection.end();
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  }
}

migrate();

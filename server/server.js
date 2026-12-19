require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const path = require("path");
const eventRoutes = require("./routes/eventRoutes");
const memberRoutes = require("./routes/memberRoutes");
const galleryRoutes = require("./routes/galleryRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const financeRoutes = require("./routes/financeRoutes");
const authRoutes = require("./routes/authRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const { verifyUserStatus } = require("./middleware/authMiddleware");
const { getCurrentAcademicYear } = require("./utils/academicYearHelper");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Public Auth Routes (Register, Login)
app.use("/api", authRoutes);

// Protected Routes (with verifyUserStatus)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/events", verifyUserStatus, eventRoutes);
app.use("/api/members", verifyUserStatus, memberRoutes);
app.use("/api/gallery", verifyUserStatus, galleryRoutes);
app.use("/api/announcements", verifyUserStatus, announcementRoutes);
app.use("/api/finance", verifyUserStatus, financeRoutes);
app.use("/api/admin", verifyUserStatus, adminUserRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("Department Association Backend is Running");
});

// Database Health Check
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.json({
            status: "ok",
            database: "connected"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: "error",
            database: "disconnected"
        });
    }
});

// GET CURRENT ACADEMIC YEAR API
app.get("/api/academic-years/current", verifyUserStatus, async (req, res) => {
    try {
        const currentYear = await getCurrentAcademicYear(db);
        res.json({
            success: true,
            currentYear,
        });
    } catch (error) {
        console.error("Get Current Academic Year Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch current academic year."
        });
    }
});

// GET ALL ACADEMIC YEARS API
app.get("/api/academic-years", verifyUserStatus, async (req, res) => {
    try {
        const currentYearObj = await getCurrentAcademicYear(db);
        const [years] = await db.query(
            `SELECT year_id, academic_year, start_date, end_date
             FROM academic_years
             ORDER BY start_date DESC`
        );

        const taggedYears = years.map((yr) => ({
            ...yr,
            is_current: yr.academic_year === currentYearObj.academic_year,
        }));

        res.json({
            success: true,
            currentAcademicYear: currentYearObj.academic_year,
            years: taggedYears,
        });
    } catch (error) {
        console.error("Get Academic Years Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch academic years."
        });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
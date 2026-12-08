const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const internshipRoutes = require("./routes/internshipRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const db = require("../database/db");

const app = express();
const PORT = process.env.PORT || 5000;

// Security headers
app.use(helmet());

// Middleware
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use("/api/internships", internshipRoutes);
app.use("/api/applications", applicationRoutes);

// General API rate limit
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Secure Internship Platform API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is healthy"
    });
});

// Database check
app.get("/api/database", (req, res) => {
    db.get("SELECT 1 AS status", (error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Database connection failed"
            });
        }

        res.json({
            success: true,
            message: "Database connected successfully"
        });
    });
});

// Routes will be added here

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
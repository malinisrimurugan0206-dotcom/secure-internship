const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const db = require("../../database/db");

// Limit application submissions
const applicationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many applications. Please try again later."
    }
});

router.post("/", applicationLimiter, (req, res) => {
    const {
        internshipId,
        applicantName,
        applicantEmail,
        coverLetter
    } = req.body;

    // Server-side validation
    if (
        !Number.isInteger(Number(internshipId)) ||
        Number(internshipId) < 1 ||
        typeof applicantName !== "string" ||
        typeof applicantEmail !== "string" ||
        typeof coverLetter !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid application details"
        });
    }

    const name = applicantName.trim();
    const email = applicantEmail.trim();
    const letter = coverLetter.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        name.length < 2 ||
        name.length > 80 ||
        !emailPattern.test(email) ||
        email.length > 120 ||
        letter.length < 20 ||
        letter.length > 1000
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide valid application details"
        });
    }

    // Check whether internship exists
    db.get(
        "SELECT id FROM internships WHERE id = ?",
        [Number(internshipId)],
        (error, internship) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to verify internship"
                });
            }

            if (!internship) {
                return res.status(404).json({
                    success: false,
                    message: "Internship not found"
                });
            }

            // Parameterized database insertion
            db.run(
                `INSERT INTO applications
                (internship_id, applicant_name, applicant_email, cover_letter)
                VALUES (?, ?, ?, ?)`,
                [
                    Number(internshipId),
                    name,
                    email,
                    letter
                ],
                function (insertError) {
                    if (insertError) {
                        return res.status(500).json({
                            success: false,
                            message: "Application submission failed"
                        });
                    }

                    res.status(201).json({
                        success: true,
                        message: "Application submitted successfully",
                        applicationId: this.lastID
                    });
                }
            );
        }
    );
});

module.exports = router;
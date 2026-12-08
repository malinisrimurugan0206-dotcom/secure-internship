const express = require("express");
const router = express.Router();
const db = require("../../database/db");

// GET all internships with pagination
router.get("/", (req, res) => {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;

    if (page < 1 || limit < 1 || limit > 100) {
        return res.status(400).json({
            success: false,
            message: "Invalid pagination values"
        });
    }

    const offset = (page - 1) * limit;

    db.all(
        `SELECT * FROM internships
         ORDER BY id DESC LIMIT ? OFFSET ?`,
        [limit, offset],
        (error, rows) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to fetch internships"
                });
            }

            res.json({
                success: true,
                page,
                limit,
                internships: rows
            });
        }
    );
});

// GET internship by ID
router.get("/:id", (req, res) => {
    const id = Number.parseInt(req.params.id, 10);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID"
        });
    }

    db.get(
        "SELECT * FROM internships WHERE id = ?",
        [id],
        (error, row) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to fetch internship"
                });
            }

            if (!row) {
                return res.status(404).json({
                    success: false,
                    message: "Internship not found"
                });
            }

            res.json({ success: true, internship: row });
        }
    );
});

// POST create internship
router.post("/", (req, res) => {
    const {
        title,
        company,
        category,
        location,
        duration,
        stipend,
        description
    } = req.body;

    if (
        !title?.trim() ||
        !company?.trim() ||
        !category?.trim() ||
        !location?.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Title, company, category and location are required"
        });
    }

    if (
        [title, company, category, location].some(
            value => typeof value !== "string" || value.trim().length > 100
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship field values"
        });
    }

    db.run(
        `INSERT INTO internships
        (title, company, category, location, duration, stipend, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            title.trim(),
            company.trim(),
            category.trim(),
            location.trim(),
            duration || "",
            stipend || "",
            description || ""
        ],
        function (error) {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to create internship"
                });
            }

            res.status(201).json({
                success: true,
                message: "Internship created successfully",
                id: this.lastID
            });
        }
    );
});

// PUT update internship
router.put("/:id", (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const { title, company, category, location, duration, stipend, description } = req.body;

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID"
        });
    }

    if (
        !title?.trim() ||
        !company?.trim() ||
        !category?.trim() ||
        !location?.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Required fields are missing"
        });
    }

    db.run(
        `UPDATE internships SET
        title = ?, company = ?, category = ?, location = ?,
        duration = ?, stipend = ?, description = ?
        WHERE id = ?`,
        [
            title.trim(),
            company.trim(),
            category.trim(),
            location.trim(),
            duration || "",
            stipend || "",
            description || "",
            id
        ],
        function (error) {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to update internship"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Internship not found"
                });
            }

            res.json({
                success: true,
                message: "Internship updated successfully"
            });
        }
    );
});

// DELETE internship
router.delete("/:id", (req, res) => {
    const id = Number.parseInt(req.params.id, 10);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID"
        });
    }

    db.run(
        "DELETE FROM internships WHERE id = ?",
        [id],
        function (error) {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to delete internship"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Internship not found"
                });
            }

            res.json({
                success: true,
                message: "Internship deleted successfully"
            });
        }
    );
});

module.exports = router;
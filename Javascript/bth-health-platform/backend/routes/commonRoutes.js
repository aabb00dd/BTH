const express = require("express");
const { getTable } = require("../models/questionModel");

const router = express.Router();
const tables = new Set(["units", "course", "medicine", "qtype"]);

router.get("/:table/all", async (req, res) => {
    const { table } = req.params;
    if (!tables.has(table)) {
        return res.status(400).json({ success: false, message: "Invalid table name" });
    }
    try {
        const records = await getTable(table);
        return res.status(200).json({ success: true, records });
    } catch {
        return res.status(500).json({ success: false, message: "Error fetching records" });
    }
});

module.exports = router;

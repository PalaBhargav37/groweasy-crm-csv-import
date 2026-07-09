const express = require("express");
const upload = require("../middleware/upload");
const { parseCsv } = require("../services/csvParser");
const { extractLeadsFromRows, BATCH_SIZE } = require("../services/aiExtractor");

const router = express.Router();

const MAX_ROWS = 5000; // sane upper bound to protect against runaway AI cost on huge files

/**
 * POST /api/leads/import
 * multipart/form-data, field name "file"
 *
 * This is the ONLY endpoint the frontend calls, and only after the user
 * clicks "Confirm" on the preview screen (per assignment Step 3).
 */
router.post("/import", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded. Attach a CSV under field name 'file'." });
    }

    let parsed;
    try {
      parsed = parseCsv(req.file.buffer);
    } catch (err) {
      return res.status(400).json({ error: `Could not parse CSV: ${err.message}` });
    }

    const { rows, headers } = parsed;

    if (rows.length === 0) {
      return res.status(400).json({ error: "The CSV file has no data rows." });
    }

    if (rows.length > MAX_ROWS) {
      return res.status(413).json({ error: `File has ${rows.length} rows; the max supported per import is ${MAX_ROWS}.` });
    }

    const result = await extractLeadsFromRows(rows);

    return res.json({
      sourceHeaders: headers,
      totalInputRows: result.totalInputRows,
      totalImported: result.totalImported,
      totalSkipped: result.totalSkipped,
      records: result.records,
      skipped: result.skipped,
      batchErrors: result.batchErrors,
      batchSize: BATCH_SIZE,
    });
  } catch (err) {
    console.error("[/api/leads/import] error:", err);
    return res.status(500).json({ error: err.message || "Internal server error during import." });
  }
});

module.exports = router;

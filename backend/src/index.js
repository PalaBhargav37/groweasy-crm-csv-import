require("dotenv").config();
const express = require("express");
const cors = require("cors");
const leadsRouter = require("./routes/import");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", provider: process.env.AI_PROVIDER || "anthropic" });
});

app.use("/api/leads", leadsRouter);

// Multer / generic error fallback (e.g. file too large, bad file type)
app.use((err, req, res, next) => {
  if (err) {
    console.error(err);
    return res.status(400).json({ error: err.message || "Upload error" });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`GrowEasy CSV importer backend listening on http://localhost:${PORT}`);
});

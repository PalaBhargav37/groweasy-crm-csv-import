const multer = require("multer");

const MAX_UPLOAD_MB = parseInt(process.env.MAX_UPLOAD_MB || "5", 10);

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isCsv =
      file.mimetype === "text/csv" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.toLowerCase().endsWith(".csv");
    if (!isCsv) {
      return cb(new Error("Only .csv files are supported"));
    }
    cb(null, true);
  },
});

module.exports = upload;

const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const AppError = require("../utils/AppError");

const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "..", "uploads"),
  // random file name; the extension comes from the checked mime type, never from the user's file name
  filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString("hex") + EXT[file.mimetype])
});

module.exports = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => EXT[file.mimetype] ? cb(null, true) : cb(new AppError("Only JPG, PNG or WEBP images are allowed", 400, "UPLOAD"))
});

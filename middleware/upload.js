const multer = require("multer");

const MAX_SIZE = 1024 * 1024; // 1 MB
const TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

// keep the file in memory, the controller saves it in MongoDB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new Error("Photo must be a PNG, JPG, GIF or WEBP image"));
  },
});

// Wraps multer so an upload error is shown on the form instead of crashing the request
exports.singlePhoto = (field) => (req, res, next) => {
  upload.single(field)(req, res, (err) => {
    if (err) {
      req.uploadError = err.code === "LIMIT_FILE_SIZE" ? "Photo must be smaller than 1 MB" : err.message;
    }
    next();
  });
};

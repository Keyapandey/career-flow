const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const types = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg"
};

const upload = multer({
    storage: multer.diskStorage({
        destination: uploadDir,
        // Random names, so files can't be guessed or overwritten
        filename: (req, file, cb) => {
            cb(null, crypto.randomBytes(16).toString("hex") + path.extname(file.originalname).toLowerCase());
        }
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (types[path.extname(file.originalname).toLowerCase()]) return cb(null, true);
        cb(new Error("Only PDF, Word and image files are allowed"));
    }
});

// Sends a clear 400 message instead of crashing on a bad upload
const uploadOne = (req, res, next) => {
    upload.single("file")(req, res, (err) => {
        if (err) {
            const message = err.code === "LIMIT_FILE_SIZE" ? "File must be 5 MB or smaller" : err.message;
            return res.status(400).json({ message });
        }
        next();
    });
};

module.exports = { uploadOne, uploadDir, types };
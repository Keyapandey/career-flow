const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");
const { FILE_TYPES, validateUpload } = require("./validate");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const types = FILE_TYPES;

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
        try {
            validateUpload(file);
            cb(null, true);
        } catch (error) {
            cb(error);
        }
    }
});

const uploadOne = (req, res, next) => {
    upload.single("file")(req, res, (err) => {
        if (err) return next(err);
        next();
    });
};

module.exports = { uploadOne, uploadDir, types };
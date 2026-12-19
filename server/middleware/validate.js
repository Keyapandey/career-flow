const mongoose = require("mongoose");
const path = require("path");

const STATUSES = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const FILE_TYPES = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".bmp": "image/bmp",
    ".tif": "image/tiff",
    ".tiff": "image/tiff"
};

const validationError = (message) => {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
};

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
const isValidEmail = (value) =>
    typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isValidId = (value) =>
    typeof value === "string" && mongoose.Types.ObjectId.isValid(value) && /^[a-f\d]{24}$/i.test(value);
const isValidDate = (value) =>
    (typeof value === "string" || value instanceof Date) && value !== "" && !Number.isNaN(new Date(value).getTime());
const isValidStatus = (value) => STATUSES.includes(value);

const validateBody = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw validationError("Request body must be an object");
    }
};

const validateSignup = ({ name, email, password } = {}) => {
    if (!isNonEmptyString(name)) throw validationError("Name is required");
    if (!isValidEmail(email)) throw validationError("Enter a valid email address");
    if (typeof password !== "string" || password.length < 6) {
        throw validationError("Password must be at least 6 characters");
    }
};

const validateLogin = ({ email, password } = {}) => {
    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
        throw validationError("Email and password are required");
    }
};

const validateApplicationFields = ({ company, role } = {}) => {
    if (!isNonEmptyString(company) || !isNonEmptyString(role)) {
        throw validationError("Company and role are required");
    }
};

const validateStatus = (status) => {
    if (!isValidStatus(status)) throw validationError("Invalid status");
};

const validateId = (id) => {
    if (!isValidId(id)) throw validationError("Invalid id");
};

const validateOptionalDate = (value, label = "Date") => {
    if (value !== undefined && value !== null && value !== "" && !isValidDate(value)) {
        throw validationError(`${label} must be a valid date`);
    }
};

const isAllowedUpload = (file) => {
    if (!file || typeof file.originalname !== "string") return false;
    const extension = path.extname(file.originalname).toLowerCase();
    const expectedMime = FILE_TYPES[extension];
    if (!expectedMime) return false;
    return file.mimetype === expectedMime ||
        (extension === ".docx" && file.mimetype === "application/zip");
};

const validateUpload = (file) => {
    if (!isAllowedUpload(file)) {
        throw validationError("Only PDF, Word and image files are allowed");
    }
};

module.exports = {
    FILE_TYPES,
    STATUSES,
    isAllowedUpload,
    isValidDate,
    isValidEmail,
    isValidId,
    isValidStatus,
    isNonEmptyString,
    validateApplicationFields,
    validateBody,
    validateId,
    validateLogin,
    validateOptionalDate,
    validateSignup,
    validateStatus,
    validateUpload
};

module.exports = (error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error.code === 11000) {
        return res.status(409).json({ message: "Email already registered" });
    }

    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File must be 5 MB or smaller" });
    }

    const isValidationError =
        error.statusCode === 400 ||
        error.status === 400 ||
        error.name === "ValidationError" ||
        error.name === "CastError" ||
        error instanceof SyntaxError;
    const clientErrorStatus = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : null;
    const status = isValidationError ? 400 : clientErrorStatus || 500;
    const message = status < 500 ? error.message || "Invalid request" : "Server error";

    if (status === 500) console.error(error);
    return res.status(status).json({ message });
};

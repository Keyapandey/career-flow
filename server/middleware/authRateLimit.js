const { rateLimit } = require("express-rate-limit");

const getRateLimitConfig = () => ({
    windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    limit: () => Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({
        message: "Too many authentication attempts. Please try again later."
    })
});

const signupLimiter = rateLimit(getRateLimitConfig());
const loginLimiter = rateLimit({ ...getRateLimitConfig(), skipSuccessfulRequests: true });
const changePasswordLimiter = rateLimit(getRateLimitConfig());

module.exports = { changePasswordLimiter, loginLimiter, signupLimiter };

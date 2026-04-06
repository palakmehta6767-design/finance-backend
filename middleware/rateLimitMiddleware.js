const rateLimit = require("express-rate-limit");

const buildLimiter = (options) =>
  rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        status: "fail",
        message: options.message
      });
    },
    ...options
  });

const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: "Too many requests. Please try again after 15 minutes."
});

const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  message: "Too many authentication attempts. Please try again after 15 minutes."
});

module.exports = {
  apiLimiter,
  authLimiter
};

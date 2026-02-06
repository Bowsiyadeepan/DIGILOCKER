const rateLimit = require('express-rate-limit');

// Upload rate limiter
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 uploads per window
  message: 'Too many uploads from this IP, please try again later.'
});

// Download/verification rate limiter (stricter)
const downloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per window
  message: 'Too many download attempts, please try again later.'
});

module.exports = { uploadLimiter, downloadLimiter };
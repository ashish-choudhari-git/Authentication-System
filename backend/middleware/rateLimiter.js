const rateLimit = require('express-rate-limit');

const otpRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour me 3 bar hi bhej skte otp
  max: 3, 
  message: {
    success: false,
    message: 'Too many OTP requests. Please try again later.'
  },
  standardHeaders: true, //this will add rate-limit-remaining in header of req, user can see hwo many attempts left
  legacyHeaders: false, //remove previous limit and add new
});

module.exports = { otpRateLimiter };

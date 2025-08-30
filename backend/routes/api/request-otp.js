const express = require('express');
const router = express.Router();
const emailService = require('../../services/emailService');
const otpService = require('../../services/otpService');
const { otpRateLimiter } = require('../../middleware/rateLimiter');
const User = require('../../dbConnection/user');

router.post('/', otpRateLimiter, async (req, res) => {
    const { email } = req.body;


    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate and store OTP
    const otp = emailService.generateOTP();
    otpService.storeOTP(email, otp);

    const emailSent = await emailService.sendOTP(email, otp);
    
    if (!emailSent) {
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP'
      });
    }

    res.json({
      success: true,
      message: 'OTP sent to your email'
    });
});


module.exports = router;
const express = require("express");
const router = express.Router();
const otpService = require('../../services/otpService');

router.post('/', (req, res) => {
    const { email, otp } = req.body;

    const result = otpService.verifyOTP(email, otp);
    
    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.json(result);
  }
);

module.exports = router;
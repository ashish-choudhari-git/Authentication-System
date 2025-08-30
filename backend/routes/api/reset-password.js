const express = require("express");
const router = express.Router();
const otpService = require('../../services/otpService');
const User = require('../../dbConnection/user');
const bcrypt = require('bcrypt');

router.post('/', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    await User.findOneAndUpdate({ email: email },{ password: hashedNewPassword });

    otpService.clearOTP(email);

    res.json({
      success: true,
      message: 'Password reset successful'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Password reset failed'
    });
  }
});

module.exports = router;
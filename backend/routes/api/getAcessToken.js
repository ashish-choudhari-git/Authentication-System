const express = require("express");
const router = express.Router();
const tokenService = require('../../services/tokenService');

router.post('/', (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    const decoded = tokenService.verifyRefreshToken(refreshToken); //this return payload email
    const accessToken = tokenService.generateAccessToken(decoded.email);

    res.json({
      success: true,
      accessToken
    });

  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const tokenService = require('../../services/tokenService');
const bcrypt = require('bcrypt');
const User = require('../../dbConnection/user');

router.post('/', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const accessToken = tokenService.generateAccessToken(email);
    const refreshToken = tokenService.generateRefreshToken(email);

    //we will store refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false, //should set true in production
      sameSite: 'lax',
      maxAge: 2 * 24 * 60 * 60 * 1000 // 2 days
    });

    res.json({
      success: true,
      accessToken,
      user: {
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

module.exports = router;
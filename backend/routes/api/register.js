const express = require("express");
const router = express.Router();
const tokenService = require('../../services/tokenService');
const User = require('../../dbConnection/user');
const bcrypt = require('bcrypt');

router.post('/', async (req, res) => {
try {
    const { username, email, password } = req.body;


    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);


    const newUser = await User.create({
      username,
      email,
      password: hashedPassword
    });


    const accessToken = tokenService.generateAccessToken(email);
    const refreshToken = tokenService.generateRefreshToken(email);


    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 2 * 24 * 60 * 60 * 1000 // 2 days
    });


    res.status(201).json({
      success: true,
      accessToken,
      user: {
        username: newUser.username,
        email: newUser.email
      }
    });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Registration failed'
      });
    }
});

module.exports = router;
const jwt = require('jsonwebtoken');

const tokenService = {

  generateAccessToken: (email) => 
  {
    return jwt.sign(
      { email }, 
      process.env.JWT_ACCESS_SECRET, 
      { expiresIn: '15m' }
    );
  },


  generateRefreshToken: (email) => 
  {
    
    return jwt.sign(
      { email }, 
      process.env.JWT_REFRESH_SECRET, 
      { expiresIn: '2d' }
    );
  },


  verifyAccessToken: (token) => 
  {
    try {
      return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (error) {
      throw new Error('Invalid access token');
    }
  },

  verifyRefreshToken: (token) => {
    try {
      return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }
};

module.exports = tokenService;
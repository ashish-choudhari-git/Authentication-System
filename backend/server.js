const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const app = express();
const { verifyToken } = require('./middleware/auth');
require('dotenv').config();

app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(cookieParser());

//routes
const login = require("./routes/api/login");
const logout = require("./routes/api/logout");
const refresh = require("./routes/api/getAcessToken");
const register = require("./routes/api/register");
const requestOtp = require("./routes/api/request-otp");
const resetPass = require("./routes/api/reset-password");
const verifyOTP = require("./routes/api/verify-otp");
app.use('/register', register);
app.use('/login',login);
app.use('/refresh', refresh);
app.use('/logout' , logout);
app.use('/request-otp', requestOtp);
app.use('/verify-otp', verifyOTP);
app.use('/reset-password', resetPass);



//Test auth endpoint to check if access token is valid or not 
//verifyToken is middleware
app.get('/test-auth', verifyToken, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});


// Protected home route
app.get('/home', verifyToken, (req, res) => {
  res.json({
    success: true,
    message: 'Logged',
    // user: req.user
  });
});


const connectDB = require('./dbConnection/dbConfig');
connectDB();


app.listen(8000, () => {
  console.log("Server running on port 8000");
})
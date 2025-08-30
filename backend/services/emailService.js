const nodemailer = require('nodemailer');

//Tried object syntax key:value, key: value
const emailService = {

  transporter: nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  }),

  generateOTP: () => {
    return Math.floor(100000 + Math.random() * 899999).toString();
  },

  sendOTP: async (email, otp) => {
    try {
    
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error('Admin email and password are incorrect (password is special password generated through security section)');
      }

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Password Reset OTP - Your Account',
        html: `
          <h2>Password Reset Request</h2>

          <p>You have requested to reset your password. Please use the following OTP to continue:</p>

          <p><strong>Your OTP is:</strong></p>
          <p><code>${otp}</code></p>

          <p><strong>Important:</strong> This OTP will expire in 5 minutes. Do not share this code with anyone.</p>

          <p>If you didn't request this password reset, please ignore this email. Your account remains secure.</p>

          <hr>

          <p>This is an automated message. Please do not reply to this email.</p>
        `
      };

      await emailService.transporter.sendMail(mailOptions);
      console.log(`OTP sent successfully to ${email}`);
      return true;

    } catch (error) {
      console.error('Email send failed:', error.message);
      return false;
    }
  }
};

module.exports = emailService;

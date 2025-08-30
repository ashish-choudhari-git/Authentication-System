const otpStorage = new Map();

const otpService = {

  storeOTP: (email, otp) => {
    const expiryTime = Date.now() + 5 * 60 * 1000; // 5 minutes ke liye vlaid rahega
    otpStorage.set(email, {
      otp,
      expiresAt: expiryTime,
      attempts: 0
    });
  },

  verifyOTP: (email, otp) => {
    const stored = otpStorage.get(email);
    
    if (!stored) {
      return { success: false, message: 'OTP not found' };
    }

    if (Date.now() > stored.expiresAt) {
      otpStorage.delete(email);
      return { success: false, message: 'OTP expired' };
    }

    if (stored.attempts >= 5) {
      otpStorage.delete(email);
      return { success: false, message: 'Too many attempts.' };
    }

    if (stored.otp !== otp) {
      stored.attempts++;
      return { success: false, message: 'Invalid OTP' };
    }

    return { success: true, message: 'OTP verified' };
  },

  clearOTP: (email) => {
    otpStorage.delete(email);
  },

  cleanExpired: () => {
    const now = Date.now();
    for (const [email, data] of otpStorage.entries()) {
      if (now > data.expiresAt) {
        otpStorage.delete(email);
      }
    }
  }
};

setInterval(() => {
  otpService.cleanExpired();
}, 7 * 60 * 1000); //after 7 minutes all email expired otps will be deleted

module.exports = otpService;

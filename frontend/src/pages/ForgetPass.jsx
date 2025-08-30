import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const ForgetPassword = () => {
  const navigate = useNavigate();
  
  //State management
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Password
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRequestOTP = async (e) => 
  {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { VITE_API_BASE_URL } = import.meta.env;

    try {
      const response = await axios.post(`${VITE_API_BASE_URL}/request-otp`, { email });
      
      if (response.data.success) {
        setSuccess('OTP sent to your email!');
        setStep(2);
      }
    } catch (error) {
      setError('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${VITE_API_BASE_URL}/verify-otp`, { email, otp });
      
      if (response.data.success) {
        setSuccess('OTP verified successfully!');
        setStep(3);
      }
    } catch (error) {
      setError('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
    {/* ^ start , $ is end of string. ?= is conditon check , .* means any, [a-z][A-Z] is easy, \d means [0-9]*/ }
    
    if (!passwordRegex.test(newPassword)) {
      setError('Password must be at least 6 characters and include uppercase, lowercase, and a number');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(`${VITE_API_BASE_URL}/reset-password`, {
        email,
        newPassword
      });
      
      if (response.data.success) {
        setSuccess('Password reset successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      setError('Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-screen bg-zinc-900 text-white p-8">
      <div className="max-w-md mx-auto">

        <h1 className="text-3xl font-bold mb-6">Reset Password</h1>
        
        <div className="flex items-center mb-8">

          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-500' : 'bg-gray-500'}`}>1</div> {/* expression interpolation*/}
          <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-blue-500' : 'bg-gray-500'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-500' : 'bg-gray-500'}`}>2</div>
          <div className={`flex-1 h-1 mx-2 ${step >= 3 ? 'bg-blue-500' : 'bg-gray-500'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-500' : 'bg-gray-500'}`}>3</div>

        </div>

        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-500 text-white p-3 rounded mb-4">
            {success}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestOTP}>
            <h2 className="text-xl mb-4">Enter Your Email</h2>
            <input 
              type="email" 
              className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded font-semibold disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <h2 className="text-xl mb-4">Enter OTP</h2>
            <p className="text-gray-400 mb-4">OTP sent to {email}</p>
            <input 
              type="number" 
              className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500 text-center text-2xl tracking-widest" 
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              required 
            />

            {/* tracking widest -> numbers ke bich gaps aa jayegi */}
            {/* replace(/\D/g, '') ->  \D means non digit, /g means apply globally. overall, it says ignore non digit characters. */}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded font-semibold disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        )}

        {/* Step 3: Password Reset */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <h2 className="text-xl mb-4">Set New Password</h2>
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500" 
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required 
            />
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500" 
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required 
            />
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded font-semibold disabled:opacity-50"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="text-blue-400 hover:text-blue-300">
            Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ForgetPassword;

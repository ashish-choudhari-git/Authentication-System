import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { VITE_API_BASE_URL } = import.meta.env;
  
  const [loginData, setLoginData] = useState({
      email: '',
      password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginChange = (e) => {
      const {name, value} = e.target;
      setLoginData((prevData) => ({
        ...prevData,
        [name]: value
      }));
  };

  const handleLoginSubmit = async(e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try{
      const response = await axios.post(`${VITE_API_BASE_URL}/login` , loginData, {
        withCredentials: true
      });
      
      const {success, message, accessToken, user} = response.data;

      if(success){
        login(accessToken, user);
        alert(message || 'Login successful!');
        navigate('/home');
      } else {
        setError('Login failed');
      }
    }
    catch(error){
      setError(error.response?.data?.message);
    } finally {
      setLoading(false);
    }

    setLoginData({
      email: '',
      password: ''
    });
  };


  return (
    <div className="w-full h-screen bg-zinc-900 text-white p-8">
      <div className="max-w-md mx-auto">

        <h1 className="text-3xl font-bold mb-6">Login</h1>

        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleLoginSubmit}>
          <input 
            type="email" 
            className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500" 
            name="email" 
            placeholder="Enter Email" 
            value={loginData.email} 
            onChange={handleLoginChange} 
            required 
          />

          <input 
            type="password" 
            className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-6 outline-none focus:border-blue-500" 
            name="password" 
            placeholder="Enter password" 
            value={loginData.password} 
            onChange={handleLoginChange} 
            required 
          />

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded font-semibold disabled:opacity-50 mb-4"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div className="text-center space-y-2">
            <p>
              Not registered yet? 
              <Link to="/register" className="text-blue-400 hover:text-blue-300 ml-1">Register Here</Link>
            </p>
            <p>
              <Link to="/ForgetPassword" className="text-blue-400 hover:text-blue-300">Forgot Password?</Link>
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}

export default LoginPage;

import React from 'react'
import { useState } from 'react';
import { Link, useNavigate} from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const RegistrationPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { VITE_API_BASE_URL } = import.meta.env;
  
  const [registerData, setRegisterData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegisterChange = (e) => 
    {
      const {name, value} = e.target;
      setRegisterData((prevData) => ({ //notice its like this ()=>()
        ...prevData,
        [name]: value
      }));
    };

  const handleRegisterSubmit = async(e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try{
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
      if(!passwordRegex.test(registerData.password)){
        return setError("Password should contain at least one Uppercase, Lowercase letter and number");
      }
      const response = await axios.post(`${VITE_API_BASE_URL}/register`, registerData, {
        withCredentials: true
      });
      
      const {success, message, accessToken, user} = response.data;
      
      if(success){
        login(accessToken, user);
        alert('Registration successful!');
        navigate('/home');
      } else {
        setError(message);
      }
      
    }
    catch(error){
    setError('Registration failed');
    } finally {
      setLoading(false);
    }

    setRegisterData({
      username: '',
      email: '',
      password: ''
    });
  };


  return (
    <div className='w-full h-screen bg-zinc-900 text-white p-8'>
      <div className="max-w-md mx-auto">
        
        <h1 className="text-3xl font-bold mb-6">Register</h1>

        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4">
            {error}
          </div>
        )} {/*isko conditional rendering bolte hai , agar error nahi hai to kuchh redner nahi hoga aur koi error aya to ye component render ho jayega. useState me error varibale hai. jsx ke andar {} ke andar js likhte hai*/}

        <form onSubmit={handleRegisterSubmit}>
          
          <input 
            type="text" 
            className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500" 
            name="username" 
            placeholder="Enter Username" 
            value={registerData.username} 
            onChange={handleRegisterChange} 
            required 
          />
          
          <input 
            type="email" 
            className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-4 outline-none focus:border-blue-500"  
            name="email" 
            placeholder="Enter email" 
            value={registerData.email} 
            onChange={handleRegisterChange} 
            required 
          />

          <input 
            type="password" 
            className="w-full px-4 py-3 rounded bg-zinc-800 border border-zinc-600 mb-6 outline-none focus:border-blue-500"  
            name="password" 
            placeholder="Enter password" 
            value={registerData.password} 
            onChange={handleRegisterChange} 
            required 
          />

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-blue-500 hover:bg-blue-600 py-3 rounded font-semibold disabled:opacity-50 mb-4"
          > {/*Agar loading === true to button disabled ho jayega*/ }
            {loading ? 'Registering...' : 'Register'}
          </button>

          <div className="text-center">
            <p>
              Already have an account?
              <Link to="/login" className="text-blue-400 hover:text-blue-300 ml-1">Login Here</Link>
            </p>
          </div>

        </form>
      </div>
    </div>
  );
};

export default RegistrationPage;

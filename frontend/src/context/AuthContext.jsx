import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

//the below function is custom hook , that return all authentication data. 
//EX: user, access token, login, logout, loading, isAuthenticated
export const useAuth = () => {
  return useContext(AuthContext);
};



export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(localStorage.getItem('accessToken'));
  const [user, setUser] = useState(localStorage.getItem('user') || 'null');
  const [loading, setLoading] = useState(true);
  const { VITE_API_BASE_URL } = import.meta.env;

  useEffect(() => {
    checkAuthStatus();
  }, []);


  const checkAuthStatus = async () => {
    try {
      // First check if we have a valid access token in localStorage
      const storedToken = accessToken;
      
      if (storedToken) {
        // checking validity of access token
          const testResponse = await axios.get(`${VITE_API_BASE_URL}/test-auth`, {
            headers: { Authorization: `Bearer ${storedToken}` }
          });
          
          if (testResponse.data.success) {
            // Access token is valid, keep user logged in
            setLoading(false);
            return;
          }
      }

      //If access token is expired, then check for valid refresh token (stored in httpOnly cookie)
      //axios.post(url, data, config)
      const refreshResponse = await axios.post(`${VITE_API_BASE_URL}/refresh`, {}, {
        withCredentials: true //browser automatically send cookies to backend
        //{}, null, undefined all are same
      });
      
      if (refreshResponse.data.success) {
        // Got new access token, save it and keep user logged in
        const newAccessToken = refreshResponse.data.accessToken;
        localStorage.setItem('accessToken', newAccessToken);
        setAccessToken(newAccessToken);
        
        // Get user info (you may want to return this from refresh endpoint)
        // const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
        // setUser(storedUser);
      }

    } catch (error) {
      // Both access and refresh tokens are invalid/expired
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      setAccessToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  //checkAuthStatus will only run on startup , but this useEffect will run several times.
  // Setup axios interceptor for automatic token refresh
  useEffect(() => 
  {
    // Request interceptor to add token on every request
    const requestInterceptor = axios.interceptors.request.use
    (
      (config) => 
        {
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
          }
        return config;
        }
    );

    // Response interceptor to handle token refresh
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response, //if response is okay , send as it is.
      async (error) => { 

        //unauthorized 401 -token expired
        if (error.response?.status === 401 && !error.config._retry) { 
          error.config._retry = true;

          try {
            const response = await axios.post(`${VITE_API_BASE_URL}/refresh`, {}, {
              withCredentials: true
            });

            if (response.data.success) {
              const newAccessToken = response.data.accessToken;
              localStorage.setItem('accessToken', newAccessToken);
              setAccessToken(newAccessToken);

              // Retry original request with new token
              error.config.headers.Authorization = `Bearer ${newAccessToken}`;
              return axios(error.config);
            }

          } catch (refreshError) {
            logout();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );

    // Cleanup function
    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [accessToken]);

  const login = (token, userData) => {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setAccessToken(token);
    setUser(userData);
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setAccessToken(null);
    setUser(null);
    setLoading(false);
    // Call backend logout to clear refresh token cookie
    axios.post(`${VITE_API_BASE_URL}/logout`, {}, { withCredentials: true });
  };

  const value = {
    accessToken,
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!accessToken, //string to boolean, if it has value then its true, otherwise false
    checkAuthStatus
  };

  //the component which will use authdata, should be within authprovider.hence other components won't access data
  //access -> const {user, isAuthenticated} = useAuth();
  return (
    <AuthContext.Provider value={value}>
      {children} 
    </AuthContext.Provider>
  );
};

//see, on startup access token is checked , if invalid then refresh token is checked, if both invalid , then remove access token , then isAutheticate = false as no value is there in it.

//after user loggedin , if he maked api call and access token gets expired, interceptors will give new access token.
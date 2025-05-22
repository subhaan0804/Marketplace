import axios from 'axios';
import API_BASE_URL from './api';
import { getAuthToken } from './tokenManager'; // Import the getter for the auth token

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for API calls
axiosInstance.interceptors.request.use(
  (config) => {
    // const token = localStorage.getItem('authToken'); // Old way: from localStorage
    const token = getAuthToken(); // New way: from tokenManager
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for API calls
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Handle errors here (like token expiration, etc.)
    
    return Promise.reject(error);
  }
);

export default axiosInstance;

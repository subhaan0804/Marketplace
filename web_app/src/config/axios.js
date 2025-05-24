import axios from 'axios';
import API_BASE_URL from './api';
import { auth } from './firebaseClient';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    if (auth.currentUser) {
      try {
        const token = await auth.currentUser.getIdToken(true);
        config.headers['Authorization'] = `Bearer ${token}`;
      } catch (error) {
        console.error("Error refreshing token for request:", error);
        return Promise.reject(error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    return Promise.reject(error);
  }
);

export default axiosInstance;

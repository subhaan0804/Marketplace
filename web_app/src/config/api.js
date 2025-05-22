// API Configuration

const API_BASE_URL = 'http://localhost:3000/api';

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    // SIGNUP: `${API_BASE_URL}/auth/signup`, // Replaced by PROCESS_USER
    // LOGIN: `${API_BASE_URL}/auth/login`, // Replaced by PROCESS_USER
    PROCESS_USER: `${API_BASE_URL}/auth/process-user`, // New endpoint
    LOGOUT: `${API_BASE_URL}/auth/logout`,
    // GOOGLE_LOGIN: `${API_BASE_URL}/auth/google-login`, // Replaced by PROCESS_USER
    // RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password` // Handled by client-side Firebase SDK
  }
};

export default API_BASE_URL;

// API Configuration

const API_BASE_URL = 'http://localhost:3000/api';

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    SIGNUP: `${API_BASE_URL}/auth/signup`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    LOGOUT: `${API_BASE_URL}/auth/logout`,
    GOOGLE_LOGIN: `${API_BASE_URL}/auth/google-login`,
    RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`
  }
};

export default API_BASE_URL;

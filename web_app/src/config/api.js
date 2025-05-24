const API_BASE_URL = 'http://localhost:3000/api';

export const API_ENDPOINTS = {
  AUTH: {
    PROCESS_USER: `${API_BASE_URL}/auth/process-user`,
    LOGOUT: `${API_BASE_URL}/auth/logout`,
  }
};

export default API_BASE_URL;

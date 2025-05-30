// Use relative paths since we're proxying through Vite
const API_BASE_PATH = '/api';

export const API_ENDPOINTS = {
  AUTH: {
    PROCESS_USER: `${API_BASE_PATH}/auth/process-user`,
    LOGOUT: `${API_BASE_PATH}/auth/logout`,
  },
  SEARCH: {
    PRODUCTS: `${API_BASE_PATH}/search`,
    SUGGESTIONS: `${API_BASE_PATH}/search/suggestions`,
    CATEGORIES: `${API_BASE_PATH}/search/categories`,
    PRICE_RANGE: `${API_BASE_PATH}/search/price-range`,
  }
};

export default API_BASE_PATH;

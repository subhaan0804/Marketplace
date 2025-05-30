/**
 * Search-related constants
 */

// Search configuration
export const SEARCH_CONFIG = {
  DEBOUNCE_DELAY: 300,
  MIN_QUERY_LENGTH: 2,
  MAX_QUERY_LENGTH: 100,
  ITEMS_PER_PAGE: 12,
  MAX_SUGGESTIONS: 10,
  SUGGESTION_DELAY: 200
};

// Sort options - Fixed to match backend exactly
export const SORT_OPTIONS = {
  RELEVANCE: 'relevance',
  PRICE_LOW: 'price-low',
  PRICE_HIGH: 'price-high',
  RATING: 'rating',
  NEWEST: 'newest'
};

// Sort option labels
export const SORT_LABELS = {
  [SORT_OPTIONS.RELEVANCE]: 'Relevance',
  [SORT_OPTIONS.PRICE_LOW]: 'Price: Low to High',
  [SORT_OPTIONS.PRICE_HIGH]: 'Price: High to Low',
  [SORT_OPTIONS.RATING]: 'Highest Rated',
  [SORT_OPTIONS.NEWEST]: 'Newest First'
};

// Filter types
export const FILTER_TYPES = {
  CATEGORY: 'category',
  PRICE: 'price',
  SORT: 'sort',
  QUERY: 'query'
};

// Price range presets (updated to Indian Rupee)
export const PRICE_RANGES = [
  { label: 'Under ₹25', min: 0, max: 25 },
  { label: '₹25 - ₹50', min: 25, max: 50 },
  { label: '₹50 - ₹100', min: 50, max: 100 },
  { label: '₹100 - ₹200', min: 100, max: 200 },
  { label: '₹200 - ₹500', min: 200, max: 500 },
  { label: '₹500+', min: 500, max: null }
];

// Search result states
export const SEARCH_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
  NO_RESULTS: 'no_results'
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  SEARCH_FAILED: 'Search failed. Please try again.',
  SUGGESTIONS_FAILED: 'Failed to load suggestions.',
  CATEGORIES_FAILED: 'Failed to load categories.',
  PRICE_RANGE_FAILED: 'Failed to load price range.'
};

// Success messages
export const SUCCESS_MESSAGES = {
  SEARCH_COMPLETE: 'Search completed successfully',
  FILTERS_APPLIED: 'Filters applied successfully',
  FILTERS_CLEARED: 'All filters cleared'
};

// Keyboard keys
export const KEYS = {
  ENTER: 'Enter',
  ESCAPE: 'Escape',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  TAB: 'Tab'
};

// Default values
export const DEFAULTS = {
  SORT_BY: SORT_OPTIONS.RELEVANCE,
  ITEMS_PER_PAGE: SEARCH_CONFIG.ITEMS_PER_PAGE,
  CURRENT_PAGE: 1,
  MIN_PRICE: 0,
  MAX_PRICE: 1000,
  CATEGORY: 'all'
};

// Validation rules
export const VALIDATION = {
  QUERY: {
    MIN_LENGTH: SEARCH_CONFIG.MIN_QUERY_LENGTH,
    MAX_LENGTH: SEARCH_CONFIG.MAX_QUERY_LENGTH,
    PATTERN: /^[a-zA-Z0-9\s\-_.,!?()]+$/
  },
  PRICE: {
    MIN: 0,
    MAX: 999999,
    DECIMAL_PLACES: 2
  },
  PAGE: {
    MIN: 1,
    MAX: 1000
  },
  LIMIT: {
    MIN: 1,
    MAX: 50
  }
};

// API endpoints (relative to base API URL)
export const SEARCH_ENDPOINTS = {
  PRODUCTS: '/search',
  SUGGESTIONS: '/search/suggestions',
  CATEGORIES: '/search/categories',
  PRICE_RANGE: '/search/price-range'
};

// Local storage keys
export const STORAGE_KEYS = {
  SEARCH_PREFERENCES: 'marketplace_search_preferences',
  RECENT_SEARCHES: 'marketplace_recent_searches',
  SEARCH_HISTORY: 'marketplace_search_history'
};
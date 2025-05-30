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

// Sort options
export const SORT_OPTIONS = {
  RELEVANCE: 'relevance',
  PRICE_ASC: 'price_asc',
  PRICE_DESC: 'price_desc',
  NEWEST: 'newest',
  OLDEST: 'oldest',
  RATING: 'rating'
};

// Sort option labels
export const SORT_LABELS = {
  [SORT_OPTIONS.RELEVANCE]: 'Most Relevant',
  [SORT_OPTIONS.PRICE_ASC]: 'Price: Low to High',
  [SORT_OPTIONS.PRICE_DESC]: 'Price: High to Low',
  [SORT_OPTIONS.NEWEST]: 'Newest First',
  [SORT_OPTIONS.OLDEST]: 'Oldest First',
  [SORT_OPTIONS.RATING]: 'Highest Rated'
};

// Filter types
export const FILTER_TYPES = {
  CATEGORY: 'category',
  PRICE: 'price',
  SORT: 'sort',
  QUERY: 'query'
};

// Price range presets
export const PRICE_RANGES = [
  { label: 'Under $25', min: 0, max: 25 },
  { label: '$25 - $50', min: 25, max: 50 },
  { label: '$50 - $100', min: 50, max: 100 },
  { label: '$100 - $200', min: 100, max: 200 },
  { label: '$200 - $500', min: 200, max: 500 },
  { label: '$500+', min: 500, max: null }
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

// CSS classes
export const CSS_CLASSES = {
  SEARCH_CONTAINER: 'search-container',
  SEARCH_INPUT: 'search-input',
  SEARCH_SUGGESTIONS: 'search-suggestions',
  SEARCH_RESULTS: 'search-results',
  SEARCH_FILTERS: 'search-filters',
  SEARCH_PAGINATION: 'search-pagination',
  SEARCH_LOADING: 'search-loading',
  SEARCH_ERROR: 'search-error',
  SEARCH_NO_RESULTS: 'search-no-results'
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

// Animation durations (in milliseconds)
export const ANIMATION = {
  SUGGESTION_DELAY: 150,
  FILTER_TRANSITION: 200,
  LOADING_SPINNER: 1000,
  FADE_IN: 300,
  SLIDE_DOWN: 250
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  MOBILE: 768,
  TABLET: 1024,
  DESKTOP: 1200
};

// Icon names (for consistency across components)
export const ICONS = {
  SEARCH: 'search',
  CLEAR: 'clear',
  FILTER: 'filter',
  SORT: 'sort',
  CLOSE: 'close',
  LOADING: 'loading',
  ERROR: 'error',
  CHEVRON_DOWN: 'chevron-down',
  CHEVRON_UP: 'chevron-up',
  CHEVRON_LEFT: 'chevron-left',
  CHEVRON_RIGHT: 'chevron-right'
};

// Color scheme for search components
export const COLORS = {
  PRIMARY: '#007bff',
  SECONDARY: '#6c757d',
  SUCCESS: '#28a745',
  ERROR: '#dc3545',
  WARNING: '#ffc107',
  INFO: '#17a2b8',
  LIGHT: '#f8f9fa',
  DARK: '#343a40'
};

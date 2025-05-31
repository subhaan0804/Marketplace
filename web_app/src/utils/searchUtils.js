/**
 * Search utility functions for URL management, formatting, and validation
 */

// Base search path
export const SEARCH_PATH = '/search';

/**
 * Parse search parameters from current URL
 * @returns {Object} Search parameters object
 */
export function parseSearchURL() {
  const urlParams = new URLSearchParams(window.location.search);
  const params = {};

  // Extract search parameters
  const query = urlParams.get('q');
  const category = urlParams.get('category');
  const minPrice = urlParams.get('minPrice');
  const maxPrice = urlParams.get('maxPrice');
  const sortBy = urlParams.get('sortBy');
  const page = urlParams.get('page');
  const minRating = urlParams.get('minRating');

  if (query) params.query = query;
  if (category) params.category = category;
  if (minPrice) params.minPrice = parseFloat(minPrice);
  if (maxPrice) params.maxPrice = parseFloat(maxPrice);
  if (sortBy) params.sortBy = sortBy;
  if (page) params.page = parseInt(page, 10);
  if (minRating) params.minRating = parseInt(minRating, 10);

  return params;
}

/**
 * Build search URL with parameters
 * @param {Object} params - Search parameters
 * @returns {string} Complete URL with search parameters
 */
export function buildSearchURL(params = {}) {
  const urlParams = new URLSearchParams();

  // Add non-empty parameters to URL
  if (params.query && params.query.trim()) {
    urlParams.set('q', params.query.trim());
  }
  if (params.category && params.category !== 'all') {
    urlParams.set('category', params.category);
  }
  if (params.minPrice && params.minPrice > 0) {
    urlParams.set('minPrice', params.minPrice.toString());
  }
  if (params.maxPrice && params.maxPrice > 0) {
    urlParams.set('maxPrice', params.maxPrice.toString());
  }  if (params.sortBy && params.sortBy !== 'relevance') {
    urlParams.set('sortBy', params.sortBy);
  }
  if (params.minRating && params.minRating > 0) {
    urlParams.set('minRating', params.minRating.toString());
  }
  if (params.page && params.page > 1) {
    urlParams.set('page', params.page.toString());
  }

  const queryString = urlParams.toString();
  return queryString ? `${SEARCH_PATH}?${queryString}` : SEARCH_PATH;
}

/**
 * Validate search parameters
 * @param {Object} params - Search parameters to validate
 * @returns {Object} Validated and cleaned parameters
 */
export function validateSearchParams(params) {
  const validated = {};

  // Validate query
  if (params.query && typeof params.query === 'string') {
    validated.query = params.query.trim().substring(0, 100); // Limit length
  }

  // Validate category
  if (params.category && typeof params.category === 'string') {
    validated.category = params.category.trim();
  }

  // Validate price range
  if (params.minPrice !== undefined) {
    const minPrice = parseFloat(params.minPrice);
    if (!isNaN(minPrice) && minPrice >= 0) {
      validated.minPrice = minPrice;
    }
  }

  if (params.maxPrice !== undefined) {
    const maxPrice = parseFloat(params.maxPrice);
    if (!isNaN(maxPrice) && maxPrice >= 0) {
      validated.maxPrice = maxPrice;
    }
  }

  // Ensure min <= max
  if (validated.minPrice && validated.maxPrice && validated.minPrice > validated.maxPrice) {
    [validated.minPrice, validated.maxPrice] = [validated.maxPrice, validated.minPrice];
  }
  // Validate sort option
  const validSortOptions = ['relevance', 'price_asc', 'price_desc', 'newest', 'oldest', 'rating'];
  if (params.sortBy && validSortOptions.includes(params.sortBy)) {
    validated.sortBy = params.sortBy;
  }

  // Validate minRating
  if (params.minRating !== undefined) {
    const minRating = parseInt(params.minRating, 10);
    if (!isNaN(minRating) && minRating >= 1 && minRating <= 5) {
      validated.minRating = minRating;
    }
  }

  // Validate page
  if (params.page !== undefined) {
    const page = parseInt(params.page, 10);
    if (!isNaN(page) && page >= 1) {
      validated.page = page;
    }
  }

  // Validate limit
  if (params.limit !== undefined) {
    const limit = parseInt(params.limit, 10);
    if (!isNaN(limit) && limit >= 1 && limit <= 50) {
      validated.limit = limit;
    }
  }

  return validated;
}

/**
 * Format price for display
 * @param {number} price - Price value
 * @returns {string} Formatted price string
 */
export function formatPrice(price) {
  if (typeof price !== 'number' || isNaN(price)) {
    return '₹0.00';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(price);
}

/**
 * Format product count for display
 * @param {number} count - Number of products
 * @returns {string} Formatted count string
 */
export function formatProductCount(count) {
  if (typeof count !== 'number' || isNaN(count)) {
    return '0 products';
  }
  
  if (count === 1) {
    return '1 product';
  }
  
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M products`;
  }
  
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K products`;
  }
  
  return `${count} products`;
}

/**
 * Debounce function for search input
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Create search filter object from parameters
 * @param {Object} params - Search parameters
 * @returns {Object} Filter object for API
 */
export function createSearchFilters(params) {
  const filters = {};

  if (params.category && params.category !== 'all') {
    filters.category = params.category;
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    filters.price = {};
    if (params.minPrice !== undefined && params.minPrice >= 0) {
      filters.price.min = params.minPrice;
    }
    if (params.maxPrice !== undefined && params.maxPrice >= 0) {
      filters.price.max = params.maxPrice;
    }
  }

  return filters;
}

/**
 * Get sort options for dropdown
 * @returns {Array} Array of sort option objects
 */
export function getSortOptions() {
  return [
    { value: 'relevance', label: 'Most Relevant' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'rating', label: 'Highest Rated' }
  ];
}

/**
 * Highlight search terms in text
 * @param {string} text - Text to highlight
 * @param {string} searchTerm - Term to highlight
 * @returns {string} Text with highlighted terms
 */
export function highlightSearchTerm(text, searchTerm) {
  if (!text || !searchTerm) {
    return text || '';
  }

  const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

/**
 * Escape special regex characters
 * @param {string} string - String to escape
 * @returns {string} Escaped string
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Generate pagination info
 * @param {number} currentPage - Current page number
 * @param {number} totalPages - Total number of pages
 * @param {number} totalCount - Total number of items
 * @param {number} itemsPerPage - Items per page
 * @returns {Object} Pagination information
 */
export function generatePaginationInfo(currentPage, totalPages, totalCount, itemsPerPage) {
  const startItem = ((currentPage - 1) * itemsPerPage) + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalCount);

  return {
    currentPage,
    totalPages,
    totalCount,
    itemsPerPage,
    startItem,
    endItem,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
    displayText: `Showing ${startItem}-${endItem} of ${totalCount} products`
  };
}

/**
 * Generate page numbers for pagination component
 * @param {number} currentPage - Current page number
 * @param {number} totalPages - Total number of pages
 * @param {number} maxVisible - Maximum visible page numbers
 * @returns {Array} Array of page numbers to display
 */
export function generatePageNumbers(currentPage, totalPages, maxVisible = 5) {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const half = Math.floor(maxVisible / 2);
  let start = Math.max(1, currentPage - half);
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/**
 * Check if search has active filters
 * @param {Object} params - Search parameters
 * @returns {boolean} True if has active filters
 */
export function hasActiveFilters(params) {
  return !!(
    (params.query && params.query.trim()) ||
    (params.category && params.category !== 'all') ||
    (params.minPrice && params.minPrice > 0) ||
    (params.maxPrice && params.maxPrice > 0) ||
    (params.sortBy && params.sortBy !== 'relevance')
  );
}

/**
 * Get filter summary text
 * @param {Object} params - Search parameters
 * @returns {string} Summary of active filters
 */
export function getFilterSummary(params) {
  const filters = [];

  if (params.query && params.query.trim()) {
    filters.push(`"${params.query}"`);
  }

  if (params.category && params.category !== 'all') {
    filters.push(`in ${params.category}`);
  }

  if (params.minPrice || params.maxPrice) {
    if (params.minPrice && params.maxPrice) {
      filters.push(`${formatPrice(params.minPrice)} - ${formatPrice(params.maxPrice)}`);
    } else if (params.minPrice) {
      filters.push(`over ${formatPrice(params.minPrice)}`);
    } else if (params.maxPrice) {
      filters.push(`under ${formatPrice(params.maxPrice)}`);
    }
  }

  return filters.length > 0 ? `Filtered by: ${filters.join(', ')}` : '';
}

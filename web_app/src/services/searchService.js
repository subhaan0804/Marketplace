import { API_ENDPOINTS } from '../config/api';

/**
 * Search Service - Handles all search-related API calls
 * Integrates with the backend search APIs
 */

class SearchService {
  
  /**
   * Search for products with filters and pagination
   * @param {Object} params - Search parameters
   * @param {string} params.query - Search query
   * @param {string} params.category - Category filter
   * @param {number} params.minPrice - Minimum price
   * @param {number} params.maxPrice - Maximum price
   * @param {number} params.page - Page number
   * @param {number} params.limit - Items per page
   * @param {string} params.sortBy - Sort order
   * @param {boolean} params.inStock - Filter by stock availability
   * @returns {Promise<Object>} Search results with pagination
   */  async searchProducts(params = {}) {
    try {
      const {
        query = '',
        category = '',
        minPrice = '',
        maxPrice = '',
        page = 1,
        limit = 12,
        sortBy = 'relevance',
        inStock = false,
        minRating = ''
      } = params;

      // Build query parameters
      const searchParams = new URLSearchParams();
      
      if (query.trim()) searchParams.append('query', query.trim());
      if (category) searchParams.append('category', category);
      if (minPrice) searchParams.append('minPrice', minPrice.toString());
      if (maxPrice) searchParams.append('maxPrice', maxPrice.toString());
      if (page) searchParams.append('page', page.toString());
      if (limit) searchParams.append('limit', limit.toString());
      if (sortBy) searchParams.append('sortBy', sortBy);
      if (inStock) searchParams.append('inStock', 'true');
      if (minRating) searchParams.append('minRating', minRating.toString());

      const url = `${API_ENDPOINTS.SEARCH.PRODUCTS}?${searchParams.toString()}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Search request failed');
      }

      // Transform backend response to frontend format
      return {
        products: data.data.products || [],
        pagination: {
          currentPage: data.data.pagination?.currentPage || 1,
          totalPages: data.data.pagination?.totalPages || 0,
          totalProducts: data.data.pagination?.totalProducts || 0,
          hasNextPage: data.data.pagination?.hasNextPage || false,
          hasPrevPage: data.data.pagination?.hasPrevPage || false,
        },
        filters: data.data.filters || {},
        success: true
      };

    } catch (error) {
      console.error('❌ Search error:', error);
      throw new Error(error.message || 'Failed to search products');
    }
  }

  /**
   * Get search suggestions for autocomplete
   * @param {string} query - Search query (minimum 2 characters)
   * @returns {Promise<Array>} Array of suggestions
   */
  async getSearchSuggestions(query = '') {
    try {      if (!query || query.length < 2) {
        return [];
      }

      const url = `${API_ENDPOINTS.SEARCH.SUGGESTIONS}?query=${encodeURIComponent(query)}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Suggestions failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        console.warn('Suggestions request failed:', data.message);
        return [];
      }

      return data.data?.suggestions || [];

    } catch (error) {
      console.error('❌ Suggestions error:', error);
      return []; // Return empty array instead of throwing
    }
  }

  /**
   * Get available categories
   * @returns {Promise<Array>} Array of categories
   */
  async getCategories() {
    try {
      const response = await fetch(API_ENDPOINTS.SEARCH.CATEGORIES, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Categories failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to get categories');
      }

      return data.data?.categories || [];

    } catch (error) {
      console.error('❌ Categories error:', error);
      throw new Error(error.message || 'Failed to get categories');
    }
  }

  /**
   * Get price range for filters
   * @returns {Promise<Object>} Price range object with min and max
   */
  async getPriceRange() {
    try {
      const response = await fetch(API_ENDPOINTS.SEARCH.PRICE_RANGE, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Price range failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to get price range');
      }

      return data.data?.priceRange || { minPrice: 0, maxPrice: 1000 };

    } catch (error) {
      console.error('❌ Price range error:', error);
      throw new Error(error.message || 'Failed to get price range');
    }
  }
}

// Export singleton instance
const searchService = new SearchService();
export default searchService;

const express = require('express');
const router = express.Router();
const {
  searchProducts,
  getSearchSuggestions,
  getCategories,
  getPriceRange
} = require('../controllers/searchController');

// Main search endpoint
// GET /api/search?query=laptop&category=Electronics&minPrice=100&maxPrice=1000&page=1&sortBy=relevance
router.get('/', searchProducts);

// Search suggestions/autocomplete
// GET /api/search/suggestions?query=lap
router.get('/suggestions', getSearchSuggestions);

// Get all available categories
// GET /api/search/categories
router.get('/categories', getCategories);

// Get price range for filters
// GET /api/search/price-range
router.get('/price-range', getPriceRange);

module.exports = router;
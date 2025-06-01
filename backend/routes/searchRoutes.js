const express = require('express');
const router = express.Router();
const {
  searchProducts,
  getSearchSuggestions,
  getCategories,
  getPriceRange,
  getBrands,
  getBrandList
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

// Get detailed brand information for a specific category (or all brands if no category specified)
// GET /api/search/brands?category=Electronics
// GET /api/search/brands (for all brands with detailed info)
router.get('/brands', getBrands);

// Get simple brand list for a specific category (or all brands if no category specified)
// GET /api/search/brand-list?category=Electronics
// GET /api/search/brand-list (for all brand names only)
router.get('/brand-list', getBrandList);

module.exports = router;
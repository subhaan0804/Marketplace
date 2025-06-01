const Product = require('../models/Product');
const { buildSearchPipeline } = require('../services/searchPipeline');
const { getSearchSuggestions: getSuggestionsService } = require('../services/suggestionsService');

// Main search function
const searchProducts = async (req, res) => {
  try {
    const { 
      query = '', 
      category = '', 
      minPrice = '', 
      maxPrice = '', 
      page = 1,
      limit = 12,
      sortBy = 'relevance', // relevance, price-low, price-high, rating, newest
      inStock = false,
      fuzzy = 1,  // ✅ Added fuzzy parameter
      minRating = ''  // ✅ Added minRating parameter
    } = req.query;

    // Convert fuzzy to integer for consistent comparison
    const fuzzyValue = parseInt(fuzzy);

    // Build the aggregation pipeline
    const searchPipeline = buildSearchPipeline({
      query: query.trim(),
      category,
      minPrice,
      maxPrice,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      inStock: inStock === 'true' || inStock === true,
      fuzzy: fuzzyValue,  // ✅ Pass fuzzy parameter to pipeline
      minRating  // ✅ Pass minRating parameter to pipeline
    });

    // Execute the aggregation
    let results = await Product.aggregate(searchPipeline);
    
    // ✅ Fallback: If fuzzy search returns no results, try regular regex search
    let usedFallback = false;
    if (fuzzyValue === 1 && query.trim() && results.length === 0) {
      console.log('Fuzzy search returned no results, falling back to regex search');
      
      // Build regex search pipeline as fallback
      const fallbackPipeline = buildSearchPipeline({
        query: query.trim(),
        category,
        minPrice,
        maxPrice,
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        inStock: inStock === 'true' || inStock === true,
        minRating,
        fuzzy: 0  // Force regex search
      });
      
      results = await Product.aggregate(fallbackPipeline);
      usedFallback = true;
    }
    
    // Get total count for pagination (use same search type as main results)
    const countPipeline = buildSearchPipeline({
      query: query.trim(),
      category,
      minPrice,
      maxPrice,
      inStock: inStock === 'true' || inStock === true,
      fuzzy: usedFallback ? 0 : fuzzyValue,  // ✅ Use fallback mode if applied
      minRating,
      countOnly: true
    });
    
    const countResult = await Product.aggregate(countPipeline);
    const totalProducts = countResult.length > 0 ? countResult[0].total : 0;
    
    // Get price range for the filtered results (use same search type as main results)
    const priceRangePipeline = buildSearchPipeline({
      query: query.trim(),
      category,
      minPrice,
      maxPrice,
      inStock: inStock === 'true' || inStock === true,
      fuzzy: usedFallback ? 0 : fuzzyValue,  // ✅ Use fallback mode if applied
      minRating,
      priceRangeOnly: true
    });
    
    const priceRangeResult = await Product.aggregate(priceRangePipeline);
    const resultPriceRange = priceRangeResult.length > 0 ? priceRangeResult[0] : { minPrice: 0, maxPrice: 0 };
    
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    res.json({
      success: true,
      data: {
        products: results,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        },
        filters: {
          query,
          category,
          minPrice,
          maxPrice,
          sortBy,
          inStock,
          fuzzy: (usedFallback ? "0" : fuzzyValue.toString()),  // ✅ Show actual search mode used
          minRating
        },
        meta: {
          minPrice: resultPriceRange.minPrice,
          maxPrice: resultPriceRange.maxPrice
        }
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching products',
      error: error.message
    });
  }
};

// Get search suggestions (autocomplete) - Now using suggestions service
const getSearchSuggestions = async (req, res) => {
  try {
    const { query, fuzzy = 1 } = req.query;
    
    // Call the suggestions service with the same parameters
    const result = await getSuggestionsService({ query, fuzzy });
    
    // Return the result directly (service handles response format)
    res.json(result);

  } catch (error) {
    console.error('Suggestions controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting suggestions',
      error: error.message
    });
  }
};

// Get available categories
const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    
    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting categories',
      error: error.message
    });
  }
};

// Get price range for filtering
const getPriceRange = async (req, res) => {
  try {
    const priceRange = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" }
        }
      },
      {
        $project: {
          _id: 0,
          minPrice: 1,
          maxPrice: 1
        }
      }
    ]);

    const range = priceRange.length > 0 ? priceRange[0] : { minPrice: 0, maxPrice: 1000 };

    res.json({
      success: true,
      data: { priceRange: range }
    });

  } catch (error) {
    console.error('Price range error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting price range',
      error: error.message
    });
  }
};

// Get detailed brand information for a specific category (or all brands if no category specified)
const getBrands = async (req, res) => {
  try {
    const { category } = req.query;
    
    // Build match stage for ALL products (both active and inactive)
    const allProductsMatchStage = {};
    if (category && category.trim() !== '') {
      allProductsMatchStage.category = category.trim();
    }

    // Aggregate pipeline to get brands with product counts and additional info
    const brandsAggregation = await Product.aggregate([
      { $match: allProductsMatchStage }, // ✅ Match ALL products first
      {
        $group: {
          _id: "$brand",
          totalProducts: { $sum: 1 }, // Count all products
          inactiveProducts: {
            $sum: { $cond: [{ $eq: ["$isActive", false] }, 1, 0] }
          },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
          avgRating: { $avg: "$rating" },
          totalStock: { $sum: "$stock" }
        }
      },
      {
        $project: {
          _id: 0,
          brand: "$_id",
          productCount: { $subtract: ["$totalProducts", "$inactiveProducts"] }, // Calculate active products
          totalProducts: 1,
          inactiveProducts: 1,
          priceRange: {
            min: "$minPrice",
            max: "$maxPrice"
          },
          avgRating: { $round: ["$avgRating", 1] },
          totalStock: 1
        }
      },
      {
        $sort: { 
          totalProducts: -1,  // Sort by total products (including inactive)
          brand: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: { 
        brands: brandsAggregation,
        category: category || 'all',
        totalBrands: brandsAggregation.length
      }
    });

  } catch (error) {
    console.error('Brands error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting brands',
      error: error.message
    });
  }
};

// Get simple brand list for a specific category (or all brands if no category specified)
const getBrandList = async (req, res) => {
  try {
    const { category } = req.query;
    
    // Build match stage for ALL products (both active and inactive)
    const allProductsMatchStage = {};
    if (category && category.trim() !== '') {
      allProductsMatchStage.category = category.trim();
    }

    // Get distinct brands from ALL products (not just active ones)
    const brands = await Product.distinct('brand', allProductsMatchStage);
    
    // Filter out null/undefined brands and sort
    const validBrands = brands
      .filter(brand => brand && brand.trim() !== '')
      .sort();

    res.json({
      success: true,
      data: {
        brands: validBrands,
        category: category || 'all',
        totalBrands: validBrands.length
      }
    });

  } catch (error) {
    console.error('Brand list error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting brand list',
      error: error.message
    });
  }
};

module.exports = {
  searchProducts,
  getSearchSuggestions,
  getCategories,
  getPriceRange,
  getBrands,
  getBrandList
};
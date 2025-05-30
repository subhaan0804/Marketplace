const Product = require('../models/Product');
const { buildSearchPipeline } = require('../utils/searchPipeline');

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
      fuzzy = 0,  
      minRating = '' 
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
      fuzzy: fuzzyValue, 
      minRating  
    });

    // Execute the aggregation
    let results = await Product.aggregate(searchPipeline);
    
    // Fallback: If fuzzy search returns no results, try regular regex search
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
      fuzzy: usedFallback ? 0 : fuzzyValue, 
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
      fuzzy: usedFallback ? 0 : fuzzyValue,  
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
          fuzzy: (usedFallback ? "0" : fuzzyValue.toString()), 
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

// Get search suggestions (autocomplete) - Enhanced with fuzzy support
const getSearchSuggestions = async (req, res) => {
  try {
    const { query, fuzzy = 0 } = req.query;
    
    if (!query || query.length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    const fuzzyValue = parseInt(fuzzy);
    let suggestionsPipeline;

    if (fuzzyValue === 1) {
      // Use Atlas Search for fuzzy suggestions
      suggestionsPipeline = [
        {
          $search: {
            index: "fuzzySearchForProducts",
            text: {
              query: query,
              path: ["name", "brand"],
              fuzzy: { maxEdits: 2, prefixLength: 1 }
            }
          }
        },
        {
          $match: { isActive: true }
        },
        {
          $group: {
            _id: null,
            names: { $addToSet: "$name" },
            brands: { $addToSet: "$brand" }
          }
        },
        {
          $project: {
            suggestions: {
              $concatArrays: [
                { $slice: ["$names", 5] },
                { $slice: ["$brands", 3] }
              ]
            }
          }
        }
      ];
    } else {
      // Use regular regex for non-fuzzy suggestions
      suggestionsPipeline = [
        {
          $match: {
            isActive: true,
            $or: [
              { name: { $regex: query, $options: 'i' } },
              { brand: { $regex: query, $options: 'i' } }
            ]
          }
        },
        {
          $group: {
            _id: null,
            names: { $addToSet: "$name" },
            brands: { $addToSet: "$brand" }
          }
        },
        {
          $project: {
            suggestions: {
              $concatArrays: [
                { $slice: ["$names", 5] },
                { $slice: ["$brands", 3] }
              ]
            }
          }
        }
      ];
    }

    const suggestions = await Product.aggregate(suggestionsPipeline);
    const suggestionList = suggestions.length > 0 ? suggestions[0].suggestions : [];

    res.json({
      success: true,
      data: { suggestions: suggestionList }
    });

  } catch (error) {
    console.error('Suggestions error:', error);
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

module.exports = {
  searchProducts,
  getSearchSuggestions,
  getCategories,
  getPriceRange
};
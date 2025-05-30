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
      inStock = false
    } = req.query;

    // Build the aggregation pipeline
    const searchPipeline = buildSearchPipeline({
      query: query.trim(),
      category,
      minPrice,
      maxPrice,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      inStock: inStock === 'true' || inStock === true
    });

    // Execute the aggregation
    const results = await Product.aggregate(searchPipeline);
    
    // Get total count for pagination (separate query)
    const countPipeline = buildSearchPipeline({
      query: query.trim(),
      category,
      minPrice,
      maxPrice,
      inStock: inStock === 'true' || inStock === true,
      countOnly: true
    });
    
    const countResult = await Product.aggregate(countPipeline);
    const totalProducts = countResult.length > 0 ? countResult[0].total : 0;
    
    // Get price range for the filtered results (without pagination)
    const priceRangePipeline = buildSearchPipeline({
      query: query.trim(),
      category,
      minPrice,
      maxPrice,
      inStock: inStock === 'true' || inStock === true,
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
          inStock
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

// Get search suggestions (autocomplete)
const getSearchSuggestions = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    const suggestions = await Product.aggregate([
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
    ]);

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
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

// Get search suggestions (autocomplete)
const getSearchSuggestions = async (req, res) => {
  try {
    const { query, fuzzy = 1 } = req.query;
    
    if (!query || query.length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    const fuzzyValue = parseInt(fuzzy);
    let suggestionsPipeline;
    let usedFallback = false;

    if (fuzzyValue === 1) {
      // Use Atlas Search compound approach for suggestions
      suggestionsPipeline = [
        {
          $search: {
            index: "fuzzySearchForProducts",
            compound: {
              should: [
                {
                  autocomplete: {
                    query: query,
                    path: "name",
                    fuzzy: {
                      maxEdits: 1,
                      prefixLength: 1
                    },
                    score: { boost: { value: 2 } }
                  }
                },
                {
                  text: {
                    query: query,
                    path: ["brand", "tags"],
                    fuzzy: {
                      maxEdits: 2,
                      prefixLength: 1
                    },
                    score: { boost: { value: 1 } }
                  }
                }
              ],
              minimumShouldMatch: 1
            }
          }
        },
        {
          $addFields: {
            searchScore: { $meta: "searchScore" }
          }
        },
        {
          $match: { isActive: true }
        },
        {
          $project: {
            name: 1,
            brand: 1,
            tags: 1,
            searchScore: 1
          }
        },
        {
          $sort: { searchScore: -1 }
        },
        {
          $limit: 20
        }
      ];

      // Execute Atlas Search
      const searchResults = await Product.aggregate(suggestionsPipeline);

      // Extract unique suggestions
      const names = [...new Set(searchResults.map(r => r.name))].slice(0, 5);
      const brands = [...new Set(searchResults.map(r => r.brand))].slice(0, 3);
      const tags = [...new Set(searchResults.flatMap(r => r.tags || []))].slice(0, 2);
      const suggestionList = [...names, ...brands, ...tags];

      // Fallback: If Atlas Search returns no suggestions, try regex
      if (suggestionList.length === 0) {
        usedFallback = true;
        
        // Fallback to regex search
        const fallbackPipeline = [
          {
            $match: {
              isActive: true,
              $or: [
                { name: { $regex: query, $options: 'i' } },
                { brand: { $regex: query, $options: 'i' } },
                { tags: { $in: [new RegExp(query, 'i')] } }
              ]
            }
          },
          {
            $project: {
              name: 1,
              brand: 1,
              tags: 1
            }
          },
          {
            $limit: 20
          }
        ];

        const fallbackResults = await Product.aggregate(fallbackPipeline);

        // Extract unique suggestions from fallback
        const fallbackNames = [...new Set(fallbackResults.map(r => r.name))].slice(0, 5);
        const fallbackBrands = [...new Set(fallbackResults.map(r => r.brand))].slice(0, 3);
        const fallbackTags = [...new Set(fallbackResults.flatMap(r => r.tags || []))].slice(0, 2);
        const fallbackList = [...fallbackNames, ...fallbackBrands, ...fallbackTags];

        return res.json({
          success: true,
          data: { 
            suggestions: fallbackList,
            searchMode: 'regex'
          }
        });
      }

      return res.json({
        success: true,
        data: { 
          suggestions: suggestionList,
          searchMode: 'atlas'
        }
      });

    } else {
      // Use regular regex for non-fuzzy suggestions
      suggestionsPipeline = [
        {
          $match: {
            isActive: true,
            $or: [
              { name: { $regex: query, $options: 'i' } },
              { brand: { $regex: query, $options: 'i' } },
              { tags: { $in: [new RegExp(query, 'i')] } }
            ]
          }
        },
        {
          $project: {
            name: 1,
            brand: 1,
            tags: 1
          }
        },
        {
          $limit: 20
        }
      ];

      const regexResults = await Product.aggregate(suggestionsPipeline);

      // Extract unique suggestions
      const regexNames = [...new Set(regexResults.map(r => r.name))].slice(0, 5);
      const regexBrands = [...new Set(regexResults.map(r => r.brand))].slice(0, 3);
      const regexTags = [...new Set(regexResults.flatMap(r => r.tags || []))].slice(0, 2);
      const suggestionList = [...regexNames, ...regexBrands, ...regexTags];

      return res.json({
        success: true,
        data: { 
          suggestions: suggestionList,
          searchMode: 'regex'
        }
      });
    }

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
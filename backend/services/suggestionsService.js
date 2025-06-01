const Product = require('../models/Product');

/**
 * Get search suggestions using Atlas Search
 * @param {string} query - Search query
 * @returns {Object} - Atlas search results with suggestions and search mode
 */
const getAtlasSearchSuggestions = async (query) => {
  try {
    // Use Atlas Search compound approach for suggestions
    const suggestionsPipeline = [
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

    return {
      success: true,
      suggestions: suggestionList,
      searchMode: 'atlas',
      fallbackUsed: false
    };

  } catch (error) {
    console.error('Atlas search suggestions error:', error);
    return {
      success: false,
      error: error.message,
      suggestions: [],
      searchMode: 'atlas',
      fallbackUsed: false
    };
  }
};

/**
 * Get search suggestions using regex search
 * @param {string} query - Search query
 * @returns {Object} - Regex search results with suggestions and search mode
 */
const getRegexSearchSuggestions = async (query) => {
  try {
    // Use regular regex for suggestions
    const suggestionsPipeline = [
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

    return {
      success: true,
      suggestions: suggestionList,
      searchMode: 'regex',
      fallbackUsed: false
    };

  } catch (error) {
    console.error('Regex search suggestions error:', error);
    return {
      success: false,
      error: error.message,
      suggestions: [],
      searchMode: 'regex',
      fallbackUsed: false
    };
  }
};

/**
 * Get search suggestions with fallback logic
 * @param {string} query - Search query
 * @returns {Object} - Fallback search results with suggestions and search mode
 */
const getFallbackSuggestions = async (query) => {
  try {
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

    return {
      success: true,
      suggestions: fallbackList,
      searchMode: 'regex',
      fallbackUsed: true
    };

  } catch (error) {
    console.error('Fallback suggestions error:', error);
    return {
      success: false,
      error: error.message,
      suggestions: [],
      searchMode: 'regex',
      fallbackUsed: true
    };
  }
};

/**
 * Main function to get search suggestions
 * @param {Object} options - Search options
 * @param {string} options.query - Search query
 * @param {number} options.fuzzy - Fuzzy search flag (1 for fuzzy, 0 for regex)
 * @returns {Object} - Search suggestions result
 */
const getSearchSuggestions = async ({ query, fuzzy = 1 }) => {
  try {
    // Validate input
    if (!query || query.length < 2) {
      return {
        success: true,
        data: { suggestions: [] }
      };
    }

    const fuzzyValue = parseInt(fuzzy);

    if (fuzzyValue === 1) {
      // Try Atlas Search first
      const atlasResult = await getAtlasSearchSuggestions(query);
      
      if (atlasResult.success && atlasResult.suggestions.length > 0) {
        return {
          success: true,
          data: {
            suggestions: atlasResult.suggestions,
            searchMode: atlasResult.searchMode
          }
        };
      }

      // If Atlas Search returns no suggestions, try fallback
      console.log('Atlas search returned no suggestions, falling back to regex search');
      const fallbackResult = await getFallbackSuggestions(query);
      
      return {
        success: true,
        data: {
          suggestions: fallbackResult.suggestions,
          searchMode: fallbackResult.searchMode
        }
      };

    } else {
      // Use regular regex for non-fuzzy suggestions
      const regexResult = await getRegexSearchSuggestions(query);
      
      return {
        success: true,
        data: {
          suggestions: regexResult.suggestions,
          searchMode: regexResult.searchMode
        }
      };
    }

  } catch (error) {
    console.error('Search suggestions service error:', error);
    return {
      success: false,
      message: 'Error getting suggestions',
      error: error.message
    };
  }
};

module.exports = {
  getSearchSuggestions,
  getAtlasSearchSuggestions,
  getRegexSearchSuggestions,
  getFallbackSuggestions
};
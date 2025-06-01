const buildSearchPipeline = (filters) => {
  try {
    // =============================================
    // RELEVANCE SCORING CONFIGURATION
    // =============================================
    const SCORING_CONFIG = {
      // Base scores
      BASE_SCORE: 100,
      
      // Atlas Search boost values
      ATLAS_PRIMARY_TERM_BOOST: 10,
      ATLAS_BRAND_BOOST: 25,
      ATLAS_AUTOCOMPLETE_BOOST: 20,
      
      // Regex search scoring weights
      EXACT_BRAND_MATCH_BONUS: 80,    // Highest priority for exact brand matches
      BRAND_TERM_BOOST: 50,           // Per term in brand (higher than name)
      NAME_TERM_BOOST: 30,            // Per term in name
      EXACT_PHRASE_NAME_BONUS: 50,    // Exact phrase match in name
      DESCRIPTION_TERM_BOOST: 5,      // Per term in description
      LENGTH_PENALTY: -1,             // Reduced penalty per extra character
      
      // Brand matching priority multipliers
      BRAND_PRIORITY_MULTIPLIER: 1.5  // Additional multiplier for brand matches
    };

    const pipeline = [];

    // Helper function to tokenize query
    const tokenizeQuery = (query) => {
      return query
        .split(/[\s,\-+]+/)
        .filter(term => term.length > 0)
        .map(term => term.toLowerCase());
    };

    // Helper function to escape regex special characters
    const escapeRegex = (str) => {
      try {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      } catch (e) {
        return str;
      }
    };

    // Helper function to safely create regex pattern
    const safeRegexPattern = (term) => {
      try {
        new RegExp(escapeRegex(term), 'i');
        return escapeRegex(term);
      } catch (e) {
        return "(?!.*)[.*+?^${}()|[\\]\\\\]";
      }
    };

    // 1. Search Logic
    if (filters.query && filters.query.length > 0) {
      const queryTerms = tokenizeQuery(filters.query);
      
      if (filters.fuzzy === 1) {
        // Atlas Search with enhanced brand boosting
        const searchStage = {
          $search: {
            index: "fuzzySearchForProducts",
            compound: {
              must: [],
              should: [],
            }
          }
        };

        // For each term, add both must and should clauses with brand priority
        queryTerms.forEach((term, index) => {
          // High priority brand matching
          searchStage.$search.compound.should.push({
            text: {
              query: term,
              path: ["brand"],
              fuzzy: {
                maxEdits: 1,
                prefixLength: 1
              },
              score: { boost: { value: SCORING_CONFIG.ATLAS_BRAND_BOOST + (SCORING_CONFIG.ATLAS_PRIMARY_TERM_BOOST - index) } }
            }
          });

          // Standard multi-field search
          searchStage.$search.compound.should.push({
            text: {
              query: term,
              path: ["name", "description", "tags"],
              fuzzy: {
                maxEdits: 1,
                prefixLength: 1
              },
              score: { boost: { value: SCORING_CONFIG.ATLAS_PRIMARY_TERM_BOOST - index } }
            }
          });

          // For critical terms (like model numbers), add stricter matching
          if (term.match(/^\d+/) || term.length <= 3) {
            searchStage.$search.compound.must.push({
              text: {
                query: term,
                path: ["name", "description", "tags", "brand"],
                fuzzy: {
                  maxEdits: 1
                }
              }
            });
          }
        });

        // Add autocomplete for the full query
        searchStage.$search.compound.should.push({
          autocomplete: {
            query: filters.query,
            path: "name",
            fuzzy: {
              maxEdits: 1,
              prefixLength: 2
            },
            score: { boost: { value: SCORING_CONFIG.ATLAS_AUTOCOMPLETE_BOOST } }
          }
        });

        pipeline.push(searchStage);

        // Add Atlas Search score
        pipeline.push({
          $addFields: {
            relevanceScore: { $meta: "searchScore" }
          }
        });

      } else {
        // Enhanced regex search with brand priority
        const regexTerms = queryTerms.map(term => safeRegexPattern(term));
        
        // Build conditions for each term
        const termConditions = regexTerms.map(term => {
          try {
            return {
              $or: [
                { name: { $regex: term, $options: 'i' } },
                { description: { $regex: term, $options: 'i' } },
                { brand: { $regex: term, $options: 'i' } },
                { tags: { $in: [new RegExp(term, 'i')] } }
              ]
            };
          } catch (e) {
            return {
              $or: [
                { name: { $regex: ".*", $options: 'i' } }
              ]
            };
          }
        });

        // Match products that contain ALL terms (AND condition)
        pipeline.push({
          $match: {
            isActive: true,
            $and: termConditions
          }
        });

        // Enhanced relevance scoring with brand priority
        pipeline.push({
          $addFields: {
            relevanceScore: {
              $add: [
                // Base score
                SCORING_CONFIG.BASE_SCORE,
                
                // HIGHEST PRIORITY: Exact brand match bonus
                {
                  $cond: [
                    {
                      $regexMatch: {
                        input: { $toLower: "$brand" },
                        regex: safeRegexPattern(filters.query.toLowerCase()),
                        options: "i"
                      }
                    },
                    SCORING_CONFIG.EXACT_BRAND_MATCH_BONUS,
                    0
                  ]
                },
                
                // High priority: Brand term matches with multiplier
                {
                  $multiply: [
                    SCORING_CONFIG.BRAND_TERM_BOOST * SCORING_CONFIG.BRAND_PRIORITY_MULTIPLIER,
                    {
                      $size: {
                        $filter: {
                          input: regexTerms,
                          as: "term",
                          cond: {
                            $regexMatch: {
                              input: { $toLower: "$brand" },
                              regex: "$$term",
                              options: "i"
                            }
                          }
                        }
                      }
                    }
                  ]
                },
                
                // Name term matches
                {
                  $multiply: [
                    SCORING_CONFIG.NAME_TERM_BOOST,
                    {
                      $size: {
                        $filter: {
                          input: regexTerms,
                          as: "term",
                          cond: {
                            $regexMatch: {
                              input: { $toLower: "$name" },
                              regex: "$$term",
                              options: "i"
                            }
                          }
                        }
                      }
                    }
                  ]
                },
                
                // Exact phrase match in name
                {
                  $cond: [
                    {
                      $regexMatch: {
                        input: { $toLower: "$name" },
                        regex: safeRegexPattern(filters.query.toLowerCase()),
                        options: "i"
                      }
                    },
                    SCORING_CONFIG.EXACT_PHRASE_NAME_BONUS,
                    0
                  ]
                },
                
                // Description term matches
                {
                  $multiply: [
                    SCORING_CONFIG.DESCRIPTION_TERM_BOOST,
                    {
                      $size: {
                        $filter: {
                          input: regexTerms,
                          as: "term",
                          cond: {
                            $regexMatch: {
                              input: { $toLower: "$description" },
                              regex: "$$term",
                              options: "i"
                            }
                          }
                        }
                      }
                    }
                  ]
                },
                
                // Reduced length penalty for name length vs query length
                {
                  $multiply: [
                    SCORING_CONFIG.LENGTH_PENALTY,
                    {
                      $max: [
                        0,
                        {
                          $subtract: [
                            { $strLenCP: "$name" },
                            { $multiply: [{ $strLenCP: filters.query }, 2] }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          }
        });

        // Optional: Add partial matches with lower scores
        if (filters.includePartialMatches) {
          pipeline.push({
            $unionWith: {
              coll: "products",
              pipeline: [
                {
                  $match: {
                    isActive: true,
                    $or: termConditions
                  }
                },
                {
                  $addFields: {
                    matchedTerms: {
                      $size: {
                        $filter: {
                          input: termConditions,
                          as: "condition",
                          cond: "$$condition"
                        }
                      }
                    }
                  }
                },
                {
                  $match: {
                    matchedTerms: { $lt: queryTerms.length }
                  }
                },
                {
                  $addFields: {
                    relevanceScore: {
                      $multiply: [
                        10,
                        {
                          $divide: ["$matchedTerms", queryTerms.length]
                        }
                      ]
                    }
                  }
                }
              ]
            }
          });
        }
      }
    }

    // 2. Additional Filters
    const matchStage = {};
    
    if (filters.fuzzy === 1 || !filters.query) {
      matchStage.isActive = true;
    }

    if (filters.category) {
      matchStage.category = filters.category;
    }

    if (filters.minPrice || filters.maxPrice) {
      matchStage.price = {};
      if (filters.minPrice) matchStage.price.$gte = Number(filters.minPrice);
      if (filters.maxPrice) matchStage.price.$lte = Number(filters.maxPrice);
    }

    if (filters.inStock) {
      matchStage.stock = { $gt: 0 };
    }

    if (filters.minRating) {
      matchStage.rating = { $gte: Number(filters.minRating) };
    }

    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    // Add relevance score for no-query searches
    if (!filters.query || filters.query.length === 0) {
      pipeline.push({
        $addFields: {
          relevanceScore: 0
        }
      });
    }

    // 3. Price Range Only
    if (filters.priceRangeOnly) {
      return [
        ...pipeline,
        {
          $group: {
            _id: null,
            minPrice: { $min: "$price" },
            maxPrice: { $max: "$price" }
          }
        },
        { $project: { _id: 0, minPrice: 1, maxPrice: 1 } }
      ];
    }

    // 4. Count Only
    if (filters.countOnly) {
      return [...pipeline, { $count: "total" }];
    }

    // 5. Sort Stage
    const sortStage = {};

    switch (filters.sortBy) {
      case 'price-low':
        sortStage.price = 1;
        break;
      case 'price-high':
        sortStage.price = -1;
        break;
      case 'rating':
        sortStage.rating = -1;
        break;
      case 'newest':
        sortStage.createdAt = -1;
        break;
      case 'relevance':
      default:
        if (filters.query) {
          sortStage.relevanceScore = -1;
          sortStage.rating = -1;
          sortStage.createdAt = -1;
        } else {
          sortStage.rating = -1;
          sortStage.createdAt = -1;
        }
        break;
    }

    pipeline.push({ $sort: sortStage });

    // 6. Pagination
    const limit = filters.limit || 12;
    const skip = (filters.page - 1) * limit;
    if (skip > 0) pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });

    // 7. Projection
    pipeline.push({
      $project: {
        name: 1,
        description: 1,
        price: 1,
        category: 1,
        images: 1,
        rating: 1,
        stock: 1,
        brand: 1,
        tags: 1,
        createdAt: 1,
        sellerId: 1,
        relevanceScore: 1
      }
    });

    return pipeline;
  } catch (error) {
    console.error('Error building search pipeline:', error);
    // Return a basic fallback pipeline
    return [
      { $match: { isActive: true } },
      { $limit: filters.limit || 12 },
      {
        $project: {
          name: 1,
          description: 1,
          price: 1,
          category: 1,
          images: 1,
          rating: 1,
          stock: 1,
          brand: 1,
          tags: 1,
          createdAt: 1,
          sellerId: 1
        }
      }
    ];
  }
};

// Wrapper function to safely execute search
const executeSearch = async function(collection, filters) {
  try {
    const pipeline = buildSearchPipeline(filters);
    const results = await collection.aggregate(pipeline).toArray();
    return results;
  } catch (error) {
    console.error('Search execution error:', error.message);
    
    if (error.code === 51111 || error.message.includes('Invalid Regex')) {
      console.log('Falling back to simple search due to regex error');
      
      const fallbackPipeline = [
        { $match: { isActive: true } },
        { $sort: { createdAt: -1 } },
        { $limit: filters.limit || 12 }
      ];
      
      if (filters.category) {
        fallbackPipeline[0].$match.category = filters.category;
      }
      
      return await collection.aggregate(fallbackPipeline).toArray();
    }
    
    throw error;
  }
};

module.exports = {
  buildSearchPipeline,
  executeSearch,
};
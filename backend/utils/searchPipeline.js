const buildSearchPipeline = (filters) => {
  const pipeline = [];

  // Helper function to tokenize query
  const tokenizeQuery = (query) => {
    // Split by spaces and common delimiters, filter out empty strings
    return query
      .split(/[\s,\-+]+/)
      .filter(term => term.length > 0)
      .map(term => term.toLowerCase());
  };

  // Helper function to escape regex special characters
  const escapeRegex = (str) => {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  // 1. Search Logic
  if (filters.query && filters.query.length > 0) {
    const queryTerms = tokenizeQuery(filters.query);
    console.log(queryTerms)
    if (filters.fuzzy === 1) {
      // Atlas Search with multi-term handling
      const searchStage = {
        $search: {
          index: "fuzzySearchForProducts",
          compound: {
            must: [], // Terms that MUST match for better relevance
            should: [], // Terms that SHOULD match for additional scoring
          }
        }
      };

      // For each term, add both must and should clauses
      queryTerms.forEach((term, index) => {
        // Add to "should" for flexible matching
        searchStage.$search.compound.should.push({
          text: {
            query: term,
            path: ["name", "brand", "description", "tags"],
            fuzzy: {
              maxEdits: 1,
              prefixLength: 1
            },
            score: { boost: { value: 10 - index } } // First terms more important
          }
        });

        // For critical terms (like model numbers), add stricter matching
        if (term.match(/^\d+/) || term.length <= 3) { // Numbers or short terms
          searchStage.$search.compound.must.push({
            text: {
              query: term,
              path: ["name", "description", "tags"],
              fuzzy: {
                maxEdits: 1 // Exact match for numbers
              }
            }
          });
        }
      });

      // Add autocomplete for the full query as a "should" for exact matches
      searchStage.$search.compound.should.push({
        autocomplete: {
          query: filters.query,
          path: "name",
          fuzzy: {
            maxEdits: 1,
            prefixLength: 2
          },
          score: { boost: { value: 20 } } // High boost for full query match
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
      // Regex search with multi-term handling
      const regexTerms = queryTerms.map(term => escapeRegex(term));
      
      // Build conditions for each term
      const termConditions = regexTerms.map(term => ({
        $or: [
          { name: { $regex: term, $options: 'i' } },
          { description: { $regex: term, $options: 'i' } },
          { brand: { $regex: term, $options: 'i' } },
          { tags: { $in: [new RegExp(term, 'i')] } }
        ]
      }));

      // Match products that contain ALL terms (AND condition)
      pipeline.push({
        $match: {
          isActive: true,
          $and: termConditions
        }
      });

      // Advanced relevance scoring for multi-term queries
      pipeline.push({
        $addFields: {
          relevanceScore: {
            $add: [
              // Base score for matching all terms
              100,
              
              // Bonus for terms appearing in name (most important)
              {
                $multiply: [
                  30,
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
              
              // Bonus for exact phrase match in name
              {
                $cond: [
                  {
                    $regexMatch: {
                      input: { $toLower: "$name" },
                      regex: filters.query.toLowerCase().replace(/\s+/g, '.*'),
                      options: "i"
                    }
                  },
                  50,
                  0
                ]
              },
              
              // Bonus for terms in brand
              {
                $multiply: [
                  50,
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
              
              // Bonus for terms in description
              {
                $multiply: [
                  5,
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
              
              // Penalty for extra unmatched content in name (prefer exact matches)
              {
                $multiply: [
                  -2,
                  {
                    $subtract: [
                      { $strLenCP: "$name" },
                      { $strLenCP: filters.query }
                    ]
                  }
                ]
              }
            ]
          }
        }
      });

      // Optional: Add a second stage to include partial matches with lower scores
      if (filters.includePartialMatches) {
        // First, store the full matches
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
                  matchedTerms: { $lt: queryTerms.length } // Partial matches only
                }
              },
              {
                $addFields: {
                  relevanceScore: {
                    $multiply: [
                      10, // Base score for partial matches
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
        sortStage.rating = -1; // Secondary sort by rating
        sortStage.createdAt = -1; // Tertiary sort by date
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
};

// Additional helper function for creating search index (Atlas Search)
const createSearchIndex = {
  name: "fuzzySearchForProducts",
  definition: {
    mappings: {
      dynamic: false,
      fields: {
        name: [
          {
            type: "string",
            analyzer: "lucene.standard"
          },
          {
            type: "autocomplete",
            analyzer: "lucene.standard",
            tokenization: "edgeGram",
            minGrams: 2,
            maxGrams: 15
          }
        ],
        brand: {
          type: "string",
          analyzer: "lucene.standard"
        },
        description: {
          type: "string",
          analyzer: "lucene.standard"
        },
        tags: {
          type: "string",
          analyzer: "lucene.standard"
        }
      }
    }
  }
};

module.exports = {
  buildSearchPipeline,
  createSearchIndex
};
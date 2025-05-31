const buildSearchPipeline = (filters) => {
  const pipeline = [];

  // 1. Search Logic: Atlas Search for fuzzy=1, Regex for fuzzy=0
  if (filters.query && filters.query.length > 0) {
    if (filters.fuzzy === 1) {
      // Use Atlas Search with hybrid autocomplete + text approach
      const searchStage = {
        $search: {
          index: "fuzzySearchForProducts", // ✅ Use the name of your Atlas Search index here
          compound: {
            should: [
              {
                autocomplete: {
                  query: filters.query,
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
                  query: filters.query,
                  path: ["brand", "description", "tags"],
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
      };
      pipeline.push(searchStage);

      // Add Atlas Search score
      pipeline.push({
        $addFields: {
          relevanceScore: { $meta: "searchScore" }
        }
      });
    } else {
      // Use regular regex search for fuzzy=0
      // This allows partial matching like "lap" finding "laptop"
      const regexMatchStage = {
        isActive: true,
        $or: [
          { name: { $regex: filters.query, $options: 'i' } },
          { description: { $regex: filters.query, $options: 'i' } },
          { brand: { $regex: filters.query, $options: 'i' } },
          { tags: { $in: [new RegExp(filters.query, 'i')] } }
        ]
      };
      pipeline.push({ $match: regexMatchStage });

      // Add manual relevance scoring for regex search
      pipeline.push({
        $addFields: {
          relevanceScore: {
            $add: [
              {
                $cond: [
                  { $regexMatch: { input: "$name", regex: filters.query, options: "i" } },
                  20,
                  0
                ]
              },
              {
                $cond: [
                  { $regexMatch: { input: "$brand", regex: filters.query, options: "i" } },
                  15,
                  0
                ]
              },
              {
                $cond: [
                  { $regexMatch: { input: "$description", regex: filters.query, options: "i" } },
                  5,
                  0
                ]
              },
              {
                $cond: [
                  {
                    $or: [
                      { $eq: [{ $toLower: "$name" }, filters.query.toLowerCase()] },
                      { $eq: [{ $toLower: "$brand" }, filters.query.toLowerCase()] }
                    ]
                  },
                  50,
                  0
                ]
              }
            ]
          }
        }
      });
    }
  }

  // 2. Additional Filters (only for non-regex search or when no query)
  const matchStage = {};
  
  // For Atlas Search (fuzzy=1), we need a separate match stage for additional filters
  // For regex search (fuzzy=0), we already included isActive in the regex match above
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

  // Only add match stage if we have filters to apply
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
      relevanceScore: 1 // keep only if you want debug
    }
  });

  return pipeline;
};

module.exports = {
  buildSearchPipeline
};
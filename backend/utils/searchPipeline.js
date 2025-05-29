const buildSearchPipeline = (filters) => {
  const pipeline = [];

  // Stage 1: Match - Basic filtering
  const matchStage = {
    isActive: true, // Only show active products
  };

  // Text search with OR condition
  if (filters.query && filters.query.length > 0) {
    matchStage.$or = [
      { name: { $regex: filters.query, $options: "i" } },
      { description: { $regex: filters.query, $options: "i" } },
      { brand: { $regex: filters.query, $options: "i" } },
      { tags: { $in: [new RegExp(filters.query, "i")] } },
    ];
  }

  // Category filter
  if (filters.category && filters.category !== "") {
    matchStage.category = filters.category;
  }

  // Price range filter
  if (filters.minPrice || filters.maxPrice) {
    matchStage.price = {};
    if (filters.minPrice) {
      matchStage.price.$gte = Number(filters.minPrice);
    }
    if (filters.maxPrice) {
      matchStage.price.$lte = Number(filters.maxPrice);
    }
  }

  pipeline.push({ $match: matchStage });

  // If this is just for counting, return count pipeline
  if (filters.countOnly) {
    pipeline.push({ $count: "total" });
    return pipeline;
  }

  // Stage 2: Add relevance scoring (only if there's a search query)
  if (filters.query && filters.query.length > 0) {
    pipeline.push({
      $addFields: {
        relevanceScore: {
          $add: [
            // Name match gets highest score
            {
              $cond: [
                {
                  $regexMatch: {
                    input: "$name",
                    regex: filters.query,
                    options: "i",
                  },
                },
                20,
                0,
              ],
            },
            // Brand match gets medium score
            {
              $cond: [
                {
                  $regexMatch: {
                    input: "$brand",
                    regex: filters.query,
                    options: "i",
                  },
                },
                15,
                0,
              ],
            },
            // Description match gets lower score
            {
              $cond: [
                {
                  $regexMatch: {
                    input: "$description",
                    regex: filters.query,
                    options: "i",
                  },
                },
                5,
                0,
              ],
            },
            // Exact match bonus
            {
              $cond: [
                {
                  $or: [
                    {
                      $eq: [{ $toLower: "$name" }, filters.query.toLowerCase()],
                    },
                    {
                      $eq: [
                        { $toLower: "$brand" },
                        filters.query.toLowerCase(),
                      ],
                    },
                  ],
                },
                50,
                0,
              ],
            },
          ],
        },
      },
    });
  } else {
    // If no search query, set relevance to 0
    pipeline.push({
      $addFields: {
        relevanceScore: 0,
      },
    });
  }

  // Stage 3: Sorting
  const sortStage = {};

  switch (filters.sortBy) {
    case "price-low":
      sortStage.price = 1;
      sortStage.rating = -1;
      break;
    case "price-high":
      sortStage.price = -1;
      sortStage.rating = -1;
      break;
    case "rating":
      sortStage.rating = -1;
      sortStage.relevanceScore = -1;
      break;
    case "newest":
      sortStage.createdAt = -1;
      sortStage.relevanceScore = -1;
      break;
    case "relevance":
    default:
      if (filters.query && filters.query.length > 0) {
        sortStage.relevanceScore = -1;
        sortStage.rating = -1;
        sortStage.createdAt = -1;
      } else {
        // If no search query, sort by rating and newest
        sortStage.rating = -1;
        sortStage.createdAt = -1;
      }
      break;
  }

  pipeline.push({ $sort: sortStage });

  // Stage 4: Pagination
  const limit = filters.limit || 12;
  const skip = (filters.page - 1) * limit;

  if (skip > 0) {
    pipeline.push({ $skip: skip });
  }
  pipeline.push({ $limit: limit });

  // Stage 5: Project - Clean up the output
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
      relevanceScore: 1, // Keep for debugging, remove in production
    },
  });

  return pipeline;
};

// Helper function for fuzzy search (alternative approach)
const buildFuzzySearchPipeline = (filters) => {
  const pipeline = [];

  // Use MongoDB's text search if available
  if (filters.query && filters.query.length > 0) {
    pipeline.push({
      $match: {
        $text: { $search: filters.query },
        isActive: true,
      },
    });

    // Add text score
    pipeline.push({
      $addFields: {
        textScore: { $meta: "textScore" },
      },
    });
  } else {
    pipeline.push({
      $match: { isActive: true },
    });
  }

  // Add other filters
  const additionalMatch = {};

  if (filters.category) {
    additionalMatch.category = filters.category;
  }

  if (filters.minPrice || filters.maxPrice) {
    additionalMatch.price = {};
    if (filters.minPrice) additionalMatch.price.$gte = Number(filters.minPrice);
    if (filters.maxPrice) additionalMatch.price.$lte = Number(filters.maxPrice);
  }

  if (Object.keys(additionalMatch).length > 0) {
    pipeline.push({ $match: additionalMatch });
  }

  // Sort by text score if available
  if (filters.query) {
    pipeline.push({
      $sort: { textScore: { $meta: "textScore" }, rating: -1 },
    });
  } else {
    pipeline.push({
      $sort: { rating: -1, createdAt: -1 },
    });
  }

  // Pagination
  const limit = filters.limit || 12;
  const skip = (filters.page - 1) * limit;

  if (skip > 0) {
    pipeline.push({ $skip: skip });
  }
  pipeline.push({ $limit: limit });

  return pipeline;
};

module.exports = {
  buildSearchPipeline,
  buildFuzzySearchPipeline,
};

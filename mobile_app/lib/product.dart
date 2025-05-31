class Product {
  final String id;
  final String name;
  final String description;
  final double price;
  final String category;
  final List<String> images;
  final double rating;
  final int stock;
  final String brand;
  final List<String> tags;
  final bool isActive;
  final String sellerId;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final double? relevanceScore;

  Product({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    required this.category,
    required this.images,
    required this.rating,
    required this.stock,
    required this.brand,
    required this.tags,
    required this.isActive,
    required this.sellerId,
    required this.createdAt,
    this.updatedAt,
    this.relevanceScore,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      price: double.tryParse(json['price'].toString()) ?? 0.0,
      category: json['category'] ?? '',
      images: List<String>.from(json['images'] ?? []),
      rating: (json['rating'] ?? 0).toDouble(),
      stock: json['stock'] ?? 0,
      brand: json['brand'] ?? '',
      tags: List<String>.from(json['tags'] ?? []),
      isActive: json['isActive'] == true || json['isActive'] == 'true',
      sellerId: json['sellerId'] ?? '',
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      updatedAt: json['updatedAt'] != null ? DateTime.tryParse(json['updatedAt']) : null,
      relevanceScore: json['relevanceScore']?.toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'name': name,
      'description': description,
      'price': price,
      'category': category,
      'images': images,
      'rating': rating,
      'stock': stock,
      'brand': brand,
      'tags': tags,
      'isActive': isActive,
      'sellerId': sellerId,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'relevanceScore': relevanceScore,
    };
  }

  // Helper method to format price for display
  String get formattedPrice {
    if (price >= 10000) {
      return '₹${(price / 100).toStringAsFixed(0)}'; // Convert paise to rupees for Indian prices
    }
    return '\$${price.toStringAsFixed(2)}';
  }

  // Helper method to check if product is low stock
  bool get isLowStock => stock <= 5 && stock > 0;

  // Helper method to check if product is out of stock
  bool get isOutOfStock => stock == 0;
}

class SearchResponse {
  final List<Product> products;
  final SearchPagination pagination;
  final SearchFilters filters;
  final SearchMeta meta;

  SearchResponse({
    required this.products,
    required this.pagination,
    required this.filters,
    required this.meta,
  });

  factory SearchResponse.fromJson(Map<String, dynamic> json) {
    final data = json['data'] ?? {};
    return SearchResponse(
      products: (data['products'] as List? ?? [])
          .map((item) => Product.fromJson(item))
          .toList(),
      pagination: SearchPagination.fromJson(data['pagination'] ?? {}),
      filters: SearchFilters.fromJson(data['filters'] ?? {}),
      meta: SearchMeta.fromJson(data['meta'] ?? {}),
    );
  }
}

class SearchPagination {
  final int currentPage;
  final int totalPages;
  final int totalProducts;
  final bool hasNextPage;
  final bool hasPrevPage;

  SearchPagination({
    required this.currentPage,
    required this.totalPages,
    required this.totalProducts,
    required this.hasNextPage,
    required this.hasPrevPage,
  });

  factory SearchPagination.fromJson(Map<String, dynamic> json) {
    return SearchPagination(
      currentPage: json['currentPage'] ?? 1,
      totalPages: json['totalPages'] ?? 1,
      totalProducts: json['totalProducts'] ?? 0,
      hasNextPage: json['hasNextPage'] ?? false,
      hasPrevPage: json['hasPrevPage'] ?? false,
    );
  }
}

class SearchFilters {
  final String query;
  final String category;
  final String minPrice;
  final String maxPrice;
  final String sortBy;
  final bool inStock;
  final String fuzzy;
  final String minRating;

  SearchFilters({
    required this.query,
    required this.category,
    required this.minPrice,
    required this.maxPrice,
    required this.sortBy,
    required this.inStock,
    required this.fuzzy,
    required this.minRating,
  });

  factory SearchFilters.fromJson(Map<String, dynamic> json) {
    return SearchFilters(
      query: json['query'] ?? '',
      category: json['category'] ?? '',
      minPrice: json['minPrice'] ?? '',
      maxPrice: json['maxPrice'] ?? '',
      sortBy: json['sortBy'] ?? 'relevance',
      inStock: json['inStock'] == true || json['inStock'] == 'true',
      fuzzy: json['fuzzy']?.toString() ?? '1',
      minRating: json['minRating'] ?? '',
    );
  }
}

class SearchMeta {
  final double minPrice;
  final double maxPrice;

  SearchMeta({
    required this.minPrice,
    required this.maxPrice,
  });

  factory SearchMeta.fromJson(Map<String, dynamic> json) {
    return SearchMeta(
      minPrice: (json['minPrice'] ?? 0).toDouble(),
      maxPrice: (json['maxPrice'] ?? 0).toDouble(),
    );
  }
}

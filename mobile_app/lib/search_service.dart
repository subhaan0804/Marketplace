import 'dart:convert';
import 'dart:async';
import 'package:http/http.dart' as http;
import 'product.dart';

class SearchService {
  // Update this to your actual backend URL
  static const String baseUrl = 'http://192.168.0.101:3000/api'; // Your local server
  // For production: static const String baseUrl = 'https://your-domain.com/api';
  
  // Headers for API requests
  static Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  // Search products with your existing MongoDB backend
  static Future<SearchResponse> searchProducts({
    String query = '',
    String category = '',
    String minPrice = '',
    String maxPrice = '',
    int page = 1,
    int limit = 12,
    String sortBy = 'relevance',
    bool inStock = false,
    int fuzzy = 1, // Your backend uses 1 for fuzzy, 0 for exact
    String minRating = '',
  }) async {
    try {
      // Build query parameters exactly as your backend expects
      final Map<String, String> queryParams = {
        if (query.isNotEmpty) 'query': query,
        if (category.isNotEmpty && category != 'All Categories') 'category': category,
        if (minPrice.isNotEmpty) 'minPrice': minPrice,
        if (maxPrice.isNotEmpty) 'maxPrice': maxPrice,
        'page': page.toString(),
        'limit': limit.toString(),
        'sortBy': sortBy,
        'inStock': inStock.toString(),
        'fuzzy': fuzzy.toString(),
        if (minRating.isNotEmpty) 'minRating': minRating,
      };

      // Build URI with query parameters
      final uri = Uri.parse('$baseUrl/search').replace(queryParameters: queryParams);
      
      print('🔍 Making search request to: $uri');
      
      // Make HTTP GET request
      final response = await http.get(
        uri,
        headers: _headers,
      ).timeout(
        const Duration(seconds: 15),
        onTimeout: () {
          throw Exception('Request timeout - please check your internet connection');
        },
      );

      print('📡 Response status: ${response.statusCode}');
      
      if (response.statusCode == 200) {
        final jsonData = json.decode(response.body);
        
        // Check if the response has the expected structure from your backend
        if (jsonData['success'] == true && jsonData['data'] != null) {
          return SearchResponse.fromJson(jsonData);
        } else {
          print('❌ Invalid response format: $jsonData');
          throw Exception('Invalid response format from server');
        }
      } else if (response.statusCode == 404) {
        throw Exception('API endpoint not found - please check your backend URL');
      } else if (response.statusCode >= 500) {
        throw Exception('Server error - please try again later');
      } else {
        print('❌ HTTP Error ${response.statusCode}: ${response.body}');
        throw Exception('Failed to search products: ${response.statusCode}');
      }
    } on http.ClientException catch (e) {
      print('🌐 Network error: $e');
      throw Exception('Network error: Please check your internet connection');
    } on FormatException catch (e) {
      print('📄 Format error: $e');
      throw Exception('Invalid response format from server');
    } on TimeoutException catch (e) {
      print('⏰ Timeout error: $e');
      throw Exception('Request timeout - please try again');
    } catch (e) {
      print('💥 Search error: $e');
      throw Exception('Error searching products: $e');
    }
  }

  // Get search suggestions from your existing MongoDB backend
  static Future<List<String>> getSearchSuggestions({
    required String query,
    int fuzzy = 1,
  }) async {
    try {
      if (query.length < 2) return [];

      final Map<String, String> queryParams = {
        'query': query,
        'fuzzy': fuzzy.toString(),
      };

      final uri = Uri.parse('$baseUrl/search/suggestions').replace(queryParameters: queryParams);
      
      print('💡 Getting suggestions from: $uri');
      
      final response = await http.get(
        uri,
        headers: _headers,
      ).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final jsonData = json.decode(response.body);
        
        if (jsonData['success'] == true && jsonData['data'] != null) {
          final suggestions = jsonData['data']['suggestions'] as List? ?? [];
          final searchMode = jsonData['data']['searchMode'] ?? 'unknown';
          
          print('🎯 Suggestions mode: $searchMode, count: ${suggestions.length}');
          
          return suggestions.cast<String>();
        }
      }
      
      return [];
    } catch (e) {
      print('💡 Error getting suggestions: $e');
      return [];
    }
  }

  // Get categories from your existing MongoDB backend
  static Future<List<String>> getCategories() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/search/categories'),
        headers: _headers,
      ).timeout(const Duration(seconds: 5));

      if (response.statusCode == 200) {
        final jsonData = json.decode(response.body);
        
        if (jsonData['success'] == true && jsonData['data'] != null) {
          final categories = jsonData['data']['categories'] as List? ?? [];
          print('📂 Categories loaded: $categories');
          return categories.cast<String>();
        }
      }
      
      // Fallback categories matching your backend's Product schema
      return ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Food', 'Other'];
    } catch (e) {
      print('📂 Error getting categories: $e');
      return ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Food', 'Other'];
    }
  }

  // Get price range from your existing MongoDB backend
  static Future<Map<String, double>> getPriceRange() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/search/price-range'),
        headers: _headers,
      ).timeout(const Duration(seconds: 5));

      if (response.statusCode == 200) {
        final jsonData = json.decode(response.body);
        
        if (jsonData['success'] == true && jsonData['data'] != null) {
          final priceRange = jsonData['data']['priceRange'];
          print('💰 Price range: ${priceRange['minPrice']} - ${priceRange['maxPrice']}');
          return {
            'minPrice': (priceRange['minPrice'] ?? 0).toDouble(),
            'maxPrice': (priceRange['maxPrice'] ?? 1000).toDouble(),
          };
        }
      }
      
      return {'minPrice': 0.0, 'maxPrice': 200000.0};
    } catch (e) {
      print('💰 Error getting price range: $e');
      return {'minPrice': 0.0, 'maxPrice': 200000.0};
    }
  }

  // Test connection to your existing backend
  static Future<bool> testConnection() async {
    try {
      // Try to get categories as a health check since your backend doesn't have /health
      final response = await http.get(
        Uri.parse('$baseUrl/search/categories'),
        headers: _headers,
      ).timeout(const Duration(seconds: 5));

      return response.statusCode == 200;
    } catch (e) {
      print('🔌 Connection test failed: $e');
      return false;
    }
  }
}

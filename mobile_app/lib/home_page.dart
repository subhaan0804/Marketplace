import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'dart:async';
import 'product.dart';
import 'search_service.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> with TickerProviderStateMixin {
  int _selectedIndex = 0;
  String _selectedCategory = 'All Categories';
  late AnimationController _animationController;
  late Animation<double> _fadeAnimation;
  
  // Enhanced search related variables
  final TextEditingController _searchController = TextEditingController();
  final FocusNode _searchFocusNode = FocusNode();
  final LayerLink _layerLink = LayerLink();
  OverlayEntry? _overlayEntry;
  
  List<Product> _searchResults = [];
  List<String> _searchSuggestions = [];
  bool _isSearching = false;
  bool _showSearchResults = false;
  bool _showSuggestions = false;
  bool _isLoadingMore = false;
  bool _isLoadingSuggestions = false;
  int _currentPage = 1;
  bool _hasMoreResults = false;
  Timer? _debounceTimer;
  String _currentSearchQuery = '';  String _lastSuggestionQuery = '';
  int _selectedSuggestionIndex = -1;
  
  // Dynamic categories from backend
  List<Map<String, dynamic>> _categories = [];
  bool _isLoadingCategories = false;
  
  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    _fadeAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));
    _animationController.forward();    // Listen to search input changes for suggestions only
    _searchController.addListener(_onSearchTextChanged);
    
    // Listen to focus changes
    _searchFocusNode.addListener(_onFocusChanged);
    
    // Load categories from backend
    _loadCategories();
  }

  @override
  void dispose() {
    _animationController.dispose();
    _searchController.dispose();
    _searchFocusNode.dispose();
    _debounceTimer?.cancel();
    _removeOverlay();
    super.dispose();
  }

  void _onSearchTextChanged() {
    final query = _searchController.text.trim();
    
    // Cancel previous timer
    _debounceTimer?.cancel();
    
    if (query.isEmpty) {
      setState(() {
        _searchSuggestions.clear();
        _showSuggestions = false;
        _selectedSuggestionIndex = -1;
      });
      _removeOverlay();
      return;
    }

    // Only get suggestions, don't perform search automatically
    _debounceTimer = Timer(const Duration(milliseconds: 300), () {
      if (query != _lastSuggestionQuery) {
        _getSuggestions(query);
      }
    });
  }

  void _onFocusChanged() {
    if (_searchFocusNode.hasFocus) {
      // Show suggestions if we have text and suggestions
      if (_searchController.text.trim().isNotEmpty && _searchSuggestions.isNotEmpty) {
        _showSuggestionsOverlay();
      }
    } else {
      // Hide suggestions when focus is lost (with delay to allow selection)
      Future.delayed(const Duration(milliseconds: 200), () {
        if (mounted && !_searchFocusNode.hasFocus) {
          _removeOverlay();
          setState(() {
            _showSuggestions = false;
            _selectedSuggestionIndex = -1;
          });
        }
      });
    }
  }

  // Explicit search method - only called when user presses enter or search button
  Future<void> _performExplicitSearch([String? queryOverride]) async {
    final query = queryOverride ?? _searchController.text.trim();
    
    if (query.isEmpty) {
      _clearSearch();
      return;
    }

    // Hide suggestions and perform search
    _removeOverlay();
    setState(() {
      _showSuggestions = false;
      _selectedSuggestionIndex = -1;
    });
    
    _searchFocusNode.unfocus();
    await _performSearch(query);
  }

  Future<void> _performSearch(String query, {bool loadMore = false}) async {
    if (query.isEmpty) return;

    setState(() {
      if (loadMore) {
        _isLoadingMore = true;
      } else {
        _isSearching = true;
        _currentPage = 1;
        _searchResults.clear();
      }
      _showSearchResults = true;
      _currentSearchQuery = query;
    });

    try {
      final response = await SearchService.searchProducts(
        query: query,
        category: _selectedCategory == 'All Categories' ? '' : _selectedCategory,
        page: loadMore ? _currentPage + 1 : 1,
        limit: 12,
        sortBy: 'relevance',
        fuzzy: 1,
      );

      setState(() {
        if (loadMore) {
          _searchResults.addAll(response.products);
          _currentPage++;
        } else {
          _searchResults = response.products;
          _currentPage = response.pagination.currentPage;
        }
        _hasMoreResults = response.pagination.hasNextPage;
        _isSearching = false;
        _isLoadingMore = false;
      });
    } catch (e) {
      setState(() {
        _isSearching = false;
        _isLoadingMore = false;
      });
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Search failed: ${e.toString()}'),
            backgroundColor: Colors.red,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        );
      }
    }
  }

  Future<void> _getSuggestions(String query) async {
    if (query.length < 2) {
      setState(() {
        _searchSuggestions.clear();
        _showSuggestions = false;
        _selectedSuggestionIndex = -1;
      });
      _removeOverlay();
      return;
    }

    setState(() {
      _isLoadingSuggestions = true;
    });

    try {
      final suggestions = await SearchService.getSearchSuggestions(
        query: query,
        fuzzy: 1,
      );
      
      _lastSuggestionQuery = query;
      
      if (mounted && _searchFocusNode.hasFocus) {
        setState(() {
          _searchSuggestions = suggestions.take(8).toList(); // Limit to 8 suggestions
          _showSuggestions = _searchSuggestions.isNotEmpty;
          _selectedSuggestionIndex = -1;
          _isLoadingSuggestions = false;
        });
        
        if (_showSuggestions) {
          _showSuggestionsOverlay();
        } else {
          _removeOverlay();
        }
      }
    } catch (e) {
      print('Failed to get suggestions: $e');
      setState(() {
        _isLoadingSuggestions = false;
        _searchSuggestions.clear();
        _showSuggestions = false;
      });
      _removeOverlay();
    }
  }

  void _showSuggestionsOverlay() {
    _removeOverlay();
    
    _overlayEntry = OverlayEntry(
      builder: (context) => Positioned(
        width: MediaQuery.of(context).size.width - 32, // Account for margins
        child: CompositedTransformFollower(
          link: _layerLink,
          showWhenUnlinked: false,
          offset: const Offset(0, 60), // Position below search bar
          child: Material(
            elevation: 8,
            borderRadius: BorderRadius.circular(12),
            child: Container(
              constraints: const BoxConstraints(maxHeight: 300),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.1),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: _buildSuggestionsContent(),
            ),
          ),
        ),
      ),
    );
    
    Overlay.of(context).insert(_overlayEntry!);
  }

  Widget _buildSuggestionsContent() {
    if (_isLoadingSuggestions) {
      return Container(
        padding: const EdgeInsets.all(16),
        child: const Row(
          children: [
            SizedBox(
              width: 16,
              height: 16,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                color: Color(0xFFFF8000),
              ),
            ),
            SizedBox(width: 12),
            Text(
              'Loading suggestions...',
              style: TextStyle(
                color: Colors.grey,
                fontSize: 14,
              ),
            ),
          ],
        ),
      );
    }

    if (_searchSuggestions.isEmpty) {
      return Container(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Icon(
              Icons.search_off,
              size: 16,
              color: Colors.grey.shade400,
            ),
            const SizedBox(width: 12),
            Text(
              'No suggestions found',
              style: TextStyle(
                color: Colors.grey.shade600,
                fontSize: 14,
              ),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      shrinkWrap: true,
      padding: EdgeInsets.zero,
      itemCount: _searchSuggestions.length,
      itemBuilder: (context, index) {
        final suggestion = _searchSuggestions[index];
        final isSelected = index == _selectedSuggestionIndex;
        
        return Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: () => _selectSuggestion(suggestion),
            borderRadius: BorderRadius.circular(8),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: isSelected ? const Color(0xFFFF8000).withOpacity(0.1) : null,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  Icon(
                    Icons.search,
                    size: 16,
                    color: isSelected ? const Color(0xFFFF8000) : Colors.grey.shade500,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      suggestion,
                      style: TextStyle(
                        fontSize: 14,
                        color: isSelected ? const Color(0xFFFF8000) : const Color(0xFF002642),
                        fontWeight: isSelected ? FontWeight.w500 : FontWeight.normal,
                      ),
                    ),
                  ),
                  Icon(
                    Icons.north_west,
                    size: 14,
                    color: Colors.grey.shade400,
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  void _removeOverlay() {
    _overlayEntry?.remove();
    _overlayEntry = null;
  }

  void _selectSuggestion(String suggestion) {
    _searchController.text = suggestion;
    _removeOverlay();
    setState(() {
      _showSuggestions = false;
      _selectedSuggestionIndex = -1;
    });
    _performExplicitSearch(suggestion);
  }

  void _clearSearch() {
    _searchController.clear();
    _removeOverlay();
    setState(() {
      _showSearchResults = false;
      _showSuggestions = false;
      _searchSuggestions.clear();
      _searchResults.clear();
      _currentSearchQuery = '';
      _selectedSuggestionIndex = -1;
    });
  }

  void _loadMoreResults() {
    if (!_isLoadingMore && _hasMoreResults && _currentSearchQuery.isNotEmpty) {
      _performSearch(_currentSearchQuery, loadMore: true);
    }
  }

  // Handle keyboard navigation for suggestions
  void _handleKeyEvent(KeyEvent event) {
    if (event is KeyDownEvent && _showSuggestions && _searchSuggestions.isNotEmpty) {
      if (event.logicalKey == LogicalKeyboardKey.arrowDown) {
        setState(() {
          _selectedSuggestionIndex = (_selectedSuggestionIndex + 1) % _searchSuggestions.length;
        });
      } else if (event.logicalKey == LogicalKeyboardKey.arrowUp) {
        setState(() {
          _selectedSuggestionIndex = _selectedSuggestionIndex <= 0 
              ? _searchSuggestions.length - 1 
              : _selectedSuggestionIndex - 1;
        });
      } else if (event.logicalKey == LogicalKeyboardKey.enter) {
        if (_selectedSuggestionIndex >= 0) {
          _selectSuggestion(_searchSuggestions[_selectedSuggestionIndex]);
        } else {        _performExplicitSearch();
        }
      } else if (event.logicalKey == LogicalKeyboardKey.escape) {
        _removeOverlay();
        setState(() {
          _showSuggestions = false;
          _selectedSuggestionIndex = -1;
        });
      }
    }
  }

  // Load categories from backend
  Future<void> _loadCategories() async {
    setState(() {
      _isLoadingCategories = true;
    });

    try {
      print('🔄 Loading categories from backend...');
      final backendCategories = await SearchService.getCategories();
      print('✅ Backend categories loaded: $backendCategories');
      
      // Create category map with icons and styling
      const Map<String, IconData> categoryIcons = {
        'Electronics': Icons.devices_rounded,
        'Clothing': Icons.checkroom_rounded,
        'Books': Icons.menu_book_rounded,
        'Home': Icons.home_rounded,
        'Sports': Icons.sports_rounded,
        'Beauty': Icons.favorite_rounded,
        'Food': Icons.restaurant_rounded,
        'Other': Icons.category_rounded,
        'Furniture': Icons.chair_rounded,
      };

      const Map<String, List<Color>> categoryGradients = {
        'Electronics': [Color(0xFF4facfe), Color(0xFF00f2fe)],
        'Clothing': [Color(0xFFfa709a), Color(0xFFfee140)],
        'Books': [Color(0xFF4ecdc4), Color(0xFF44a08d)],
        'Home': [Color(0xFFffecd2), Color(0xFFfcb69f)],
        'Sports': [Color(0xFF667eea), Color(0xFF764ba2)],
        'Beauty': [Color(0xFFa8edea), Color(0xFFfed6e3)],
        'Food': [Color(0xFFfbc2eb), Color(0xFFa6c1ee)],
        'Other': [Color(0xFFd299c2), Color(0xFFfef9d7)],
        'Furniture': [Color(0xFF89f7fe), Color(0xFF66a6ff)],
      };

      final List<Map<String, dynamic>> categories = [
        {
          'name': 'All Categories',
          'icon': Icons.apps_rounded,
          'gradient': [const Color(0xFF667eea), const Color(0xFF764ba2)],
          'description': 'Browse everything',
          'itemCount': '1000+',
        },
      ];

      // Add backend categories with styling
      for (String category in backendCategories) {
        categories.add({
          'name': category,
          'icon': categoryIcons[category] ?? Icons.category_rounded,
          'gradient': categoryGradients[category] ?? [const Color(0xFF667eea), const Color(0xFF764ba2)],
          'description': _getCategoryDescription(category),
          'itemCount': '${_getEstimatedItemCount(category)}+',
        });
      }

      setState(() {
        _categories = categories;
        _isLoadingCategories = false;
      });
    } catch (e) {
      print('Error loading categories: $e');
      setState(() {
        _isLoadingCategories = false;
        // Fallback to default categories if backend fails
        _categories = [
          {
            'name': 'All Categories',
            'icon': Icons.apps_rounded,
            'gradient': [const Color(0xFF667eea), const Color(0xFF764ba2)],
            'description': 'Browse everything',
            'itemCount': '1000+',
          },
          {
            'name': 'Electronics',
            'icon': Icons.devices_rounded,
            'gradient': [const Color(0xFF4facfe), const Color(0xFF00f2fe)],
            'description': 'Latest tech',
            'itemCount': '250+',
          },
          {
            'name': 'Books',
            'icon': Icons.menu_book_rounded,
            'gradient': [const Color(0xFF4ecdc4), const Color(0xFF44a08d)],
            'description': 'Knowledge hub',
            'itemCount': '500+',
          },
        ];
      });
    }
  }

  String _getCategoryDescription(String category) {
    switch (category) {
      case 'Electronics': return 'Latest tech';
      case 'Clothing': return 'Fashion styles';
      case 'Books': return 'Knowledge hub';
      case 'Home': return 'Home essentials';
      case 'Sports': return 'Active lifestyle';
      case 'Beauty': return 'Wellness care';
      case 'Food': return 'Fresh & tasty';
      case 'Furniture': return 'Home comfort';
      default: return 'Quality products';
    }
  }

  int _getEstimatedItemCount(String category) {
    switch (category) {
      case 'Electronics': return 250;
      case 'Clothing': return 300;
      case 'Books': return 500;
      case 'Home': return 150;
      case 'Sports': return 180;
      case 'Beauty': return 200;
      case 'Food': return 120;
      case 'Furniture': return 80;
      default: return 100;
    }
  }

  // Perform category-specific search when category is clicked
  Future<void> _performCategorySearch(String categoryName) async {
    setState(() {
      _selectedCategory = categoryName;
      _isSearching = true;
      _showSearchResults = true;
      _searchResults.clear();
      _currentPage = 1;
      _currentSearchQuery = categoryName == 'All Categories' ? '' : categoryName;
    });

    _searchController.clear();
    _removeOverlay();

    try {
      final response = await SearchService.searchProducts(
        query: '',
        category: categoryName == 'All Categories' ? '' : categoryName,
        page: 1,
        limit: 12,
        sortBy: 'relevance',
        fuzzy: 1,
      );

      setState(() {
        _searchResults = response.products;
        _hasMoreResults = response.pagination.hasNextPage;
        _currentPage = response.pagination.currentPage;
        _isSearching = false;
      });
    } catch (e) {
      setState(() {
        _isSearching = false;
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error searching products: $e')),
        );
      }
    }
  }

  // Sample promotional images data
  final List<Map<String, String>> _promotionalImages = [
    {
      'image': 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-05-30%20205818-CmmDjW5lqL9bOESE2ZrwlZNGz82LWN.png',
      'title': 'Big Sale',
      'subtitle': 'Don\'t miss out on amazing deals today!',
    },
    {
      'image': 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-05-30%20205717-bq8a7IRzdP1o1RRSXqNiIVx6WWnSqz.png',
      'title': 'Groceries & Electronics',
      'subtitle': 'Unbeatable deals await you',
    },
    {
      'image': 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-05-30%20205818-CmmDjW5lqL9bOESE2ZrwlZNGz82LWN.png',
      'title': 'Limited Time Offers',
      'subtitle': 'Shop now before it\'s too late!',
    },
    {
      'image': 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-05-30%20205717-bq8a7IRzdP1o1RRSXqNiIVx6WWnSqz.png',
      'title': 'Fresh Groceries',
      'subtitle': 'Quality products at best prices',
    },
  ];

  Widget _buildCategoryCard(Map<String, dynamic> category, int index) {
    final isSelected = category['name'] == _selectedCategory;
    
    return AnimatedBuilder(
      animation: _fadeAnimation,
      builder: (context, child) {
        return Transform.translate(
          offset: Offset(0, 50 * (1 - _fadeAnimation.value)),
          child: Opacity(
            opacity: _fadeAnimation.value,            child: GestureDetector(
              onTap: () {
                HapticFeedback.lightImpact();
                _performCategorySearch(category['name']);
              },
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                curve: Curves.easeInOut,
                width: 140,
                margin: EdgeInsets.only(
                  left: index == 0 ? 16 : 8,
                  right: index == _categories.length - 1 ? 16 : 8,
                  top: 12,
                  bottom: 12,
                ),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: category['gradient'],
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: category['gradient'][0].withOpacity(0.3),
                      blurRadius: isSelected ? 20 : 12,
                      offset: const Offset(0, 8),
                      spreadRadius: isSelected ? 2 : 0,
                    ),
                  ],
                  border: isSelected
                      ? Border.all(
                          color: Colors.white.withOpacity(0.5),
                          width: 2,
                        )
                      : null,
                ),
                child: Material(
                  color: Colors.transparent,                  child: InkWell(
                    borderRadius: BorderRadius.circular(20),
                    onTap: () {
                      HapticFeedback.lightImpact();
                      _performCategorySearch(category['name']);
                    },
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          // Icon with background
                          Container(
                            width: 50,
                            height: 50,
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(15),
                              border: Border.all(
                                color: Colors.white.withOpacity(0.3),
                                width: 1,
                              ),
                            ),
                            child: Icon(
                              category['icon'],
                              color: Colors.white,
                              size: 28,
                            ),
                          ),
                          const SizedBox(height: 12),
                          
                          // Category name
                          Text(
                            category['name'],
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              letterSpacing: 0.5,
                            ),
                            textAlign: TextAlign.center,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 4),
                          
                          // Description
                          Text(
                            category['description'],
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.8),
                              fontSize: 10,
                              fontWeight: FontWeight.w400,
                            ),
                            textAlign: TextAlign.center,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 6),
                          
                          // Item count badge
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Text(
                              category['itemCount'],
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 9,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildSearchResults() {
    if (_isSearching && _searchResults.isEmpty) {
      return Container(
        margin: const EdgeInsets.all(16),
        child: const Center(
          child: Column(
            children: [
              CircularProgressIndicator(
                color: Color(0xFFFF8000),
              ),
              SizedBox(height: 16),
              Text(
                'Searching products...',
                style: TextStyle(
                  color: Color(0xFF002642),
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_searchResults.isEmpty && _currentSearchQuery.isNotEmpty) {
      return Container(
        margin: const EdgeInsets.all(16),
        padding: const EdgeInsets.all(32),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 15,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: Column(
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: Colors.grey.shade100,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Icon(
                Icons.search_off_rounded,
                color: Colors.grey.shade400,
                size: 40,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'No results found for "$_currentSearchQuery"',
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w600,
                color: Color(0xFF002642),
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              'Try adjusting your search terms or browse our categories',
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey.shade600,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _clearSearch,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFFF8000),
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: const Text('Browse Categories'),
            ),
          ],
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Search results header
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            children: [
              Container(
                width: 4,
                height: 24,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFFFF8000), Color(0xFFFF6B35)],
                  ),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(width: 12),              Expanded(
                child: Text(
                  _currentSearchQuery.isNotEmpty
                      ? 'Search Results for "$_currentSearchQuery"'
                      : _selectedCategory != 'All Categories'
                          ? '$_selectedCategory Products'
                          : 'All Products',
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF002642),
                    letterSpacing: 0.5,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: const Color(0xFFFF8000).withOpacity(0.1),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '${_searchResults.length} items',
                  style: const TextStyle(
                    color: Color(0xFFFF8000),
                    fontWeight: FontWeight.w600,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),
        ),

        // Products grid with responsive layout
        LayoutBuilder(
          builder: (context, constraints) {
            // Calculate responsive grid parameters
            final screenWidth = constraints.maxWidth;
            final cardWidth = (screenWidth - 48) / 2; // Account for padding and spacing
            final aspectRatio = _calculateOptimalAspectRatio(cardWidth);
            
            return Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  childAspectRatio: aspectRatio,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                ),
                itemCount: _searchResults.length + (_hasMoreResults ? 1 : 0),
                itemBuilder: (context, index) {
                  if (index == _searchResults.length && _hasMoreResults) {
                    return _buildLoadMoreButton();
                  }
                  return _buildProductCard(_searchResults[index]);
                },
              ),
            );
          },
        ),

        if (_isLoadingMore)
          const Padding(
            padding: EdgeInsets.all(16.0),
            child: Center(
              child: CircularProgressIndicator(
                color: Color(0xFFFF8000),
              ),
            ),
          ),
      ],
    );
  }

  // Calculate optimal aspect ratio based on screen size
  double _calculateOptimalAspectRatio(double cardWidth) {
    if (cardWidth < 150) {
      return 0.65; // Taller cards for very small screens
    } else if (cardWidth < 200) {
      return 0.7; // Medium height for small screens
    } else {
      return 0.75; // Standard ratio for larger screens
    }
  }

  // Fixed product card with overflow prevention
  Widget _buildProductCard(Product product) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final cardHeight = constraints.maxHeight;
        final imageHeight = cardHeight * 0.6; // 60% for image
        final contentHeight = cardHeight * 0.4; // 40% for content
        
        return Container(
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.08),
                blurRadius: 12,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Material(
            color: Colors.transparent,
            child: InkWell(
              borderRadius: BorderRadius.circular(16),
              onTap: () {
                HapticFeedback.lightImpact();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Viewing ${product.name}'),
                    duration: const Duration(seconds: 2),
                    backgroundColor: const Color(0xFFFF8000),
                    behavior: SnackBarBehavior.floating,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                );
              },
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Product image with fixed height
                  SizedBox(
                    height: imageHeight,
                    width: double.infinity,
                    child: Container(
                      decoration: const BoxDecoration(
                        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
                        color: Color(0xFFF5F5F5),
                      ),
                      child: Stack(
                        children: [
                          ClipRRect(
                            borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                            child: product.images.isNotEmpty
                                ? Image.network(
                                    product.images.first,
                                    fit: BoxFit.cover,
                                    width: double.infinity,
                                    height: double.infinity,
                                    errorBuilder: (context, error, stackTrace) {
                                      return Container(
                                        color: Colors.grey.shade100,
                                        child: const Icon(
                                          Icons.image_not_supported,
                                          size: 40,
                                          color: Colors.grey,
                                        ),
                                      );
                                    },
                                    loadingBuilder: (context, child, loadingProgress) {
                                      if (loadingProgress == null) return child;
                                      return Container(
                                        color: Colors.grey.shade100,
                                        child: const Center(
                                          child: CircularProgressIndicator(
                                            color: Color(0xFFFF8000),
                                            strokeWidth: 2,
                                          ),
                                        ),
                                      );
                                    },
                                  )
                                : Container(
                                    color: Colors.grey.shade100,
                                    child: const Icon(
                                      Icons.image,
                                      size: 40,
                                      color: Colors.grey,
                                    ),
                                  ),
                          ),
                          
                          // Stock badge with responsive sizing
                          if (product.stock <= 5 && product.stock > 0)
                            Positioned(
                              top: 6,
                              right: 6,
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                                decoration: BoxDecoration(
                                  color: Colors.orange,
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Text(
                                  'Only ${product.stock} left',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 9,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ),
                            ),
                          
                          if (product.stock == 0)
                            Positioned(
                              top: 6,
                              right: 6,
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                                decoration: BoxDecoration(
                                  color: Colors.red,
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: const Text(
                                  'Out of Stock',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 9,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),                  // Product details with fixed height and overflow handling
                  SizedBox(
                    height: contentHeight,
                    child: Padding(
                      padding: const EdgeInsets.all(10),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          // Top section - Product name and brand
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // Product name with flexible height
                                Text(
                                  product.name,
                                  style: const TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w600,
                                    color: Color(0xFF002642),
                                    height: 1.2,
                                  ),
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                
                                // Small spacing
                                const SizedBox(height: 2),

                                // Brand with flexible height
                                if (product.brand.isNotEmpty)
                                  Text(
                                    product.brand,
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: Colors.grey.shade600,
                                      fontWeight: FontWeight.w400,
                                    ),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                              ],
                            ),
                          ),
                          
                          // Bottom section - Rating and price row (stuck to bottom)
                          SizedBox(
                            height: 20,
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.center,
                              children: [
                                // Rating
                                Flexible(
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Icon(
                                        Icons.star,
                                        size: 12,
                                        color: Color(0xFFFF8000),
                                      ),
                                      const SizedBox(width: 2),
                                      Text(
                                        product.rating.toStringAsFixed(1),
                                        style: const TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w500,
                                          color: Color(0xFF002642),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                
                                const SizedBox(width: 8),

                                // Price
                                Flexible(
                                  child: Text(
                                    product.formattedPrice,
                                    style: const TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: Color(0xFFFF8000),
                                    ),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildLoadMoreButton() {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: const Color(0xFFFF8000),
          width: 2,
        ),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: _loadMoreResults,
          child: const Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.add_circle_outline,
                size: 32,
                color: Color(0xFFFF8000),
              ),
              SizedBox(height: 6),
              Text(
                'Load More',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFFFF8000),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
  @override
  Widget build(BuildContext context) {
    return KeyboardListener(
      focusNode: FocusNode(),
      onKeyEvent: _handleKeyEvent,
      child: Scaffold(
        backgroundColor: const Color(0xFFFFFBE6),
        body: Column(
          children: [
            // Custom AppBar to prevent overflow
            Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [Color(0xFF002642), Color(0xFF1a365d)],
                ),
              ),
              child: SafeArea(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Header with logo and notification
                    Container(
                      height: 56,
                      padding: const EdgeInsets.symmetric(horizontal: 16.0),
                      child: Row(
                        children: [
                          // Logo container
                          Container(
                            padding: const EdgeInsets.all(6),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: SvgPicture.asset(
                              'asset/logo-icon.svg',
                              height: 22,
                              width: 22,
                            ),
                          ),
                         
                          const Spacer(),
                          // Notification button
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: IconButton(
                              onPressed: () {},
                              icon: const Icon(
                                Icons.notifications_outlined,
                                color: Colors.white,
                                size: 18,
                              ),
                              padding: EdgeInsets.zero,
                            ),
                          ),
                        ],
                      ),
                    ),
                    
                    // Enhanced Search bar with overlay suggestions
                    Container(
                      margin: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                      child: CompositedTransformTarget(
                        link: _layerLink,
                        child: Container(
                          height: 52,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: _searchFocusNode.hasFocus 
                                  ? const Color(0xFFFF8000)
                                  : Colors.grey.shade200,
                              width: _searchFocusNode.hasFocus ? 2 : 1,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withOpacity(0.06),
                                blurRadius: 8,
                                offset: const Offset(0, 2),
                              ),
                            ],
                          ),
                          child: Row(
                            children: [
                              // Search icon
                              const SizedBox(width: 14),
                             
                              const SizedBox(width: 10),
                              
                              // Text field
                              Expanded(
                                child: TextField(
                                  controller: _searchController,
                                  focusNode: _searchFocusNode,
                                  decoration: InputDecoration(
                                    hintText: 'Search products...',
                                    hintStyle: TextStyle(
                                      color: Colors.grey.shade500,
                                      fontSize: 14,
                                      fontWeight: FontWeight.w400,
                                    ),
                                    border: InputBorder.none,
                                    contentPadding: EdgeInsets.zero,
                                    isDense: true,
                                  ),
                                  style: const TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w400,
                                  ),
                                  onSubmitted: (value) => _performExplicitSearch(),
                                ),
                              ),
                              
                              // Clear button (when there's text)
                              if (_searchController.text.isNotEmpty)
                                IconButton(
                                  onPressed: _clearSearch,
                                  icon: const Icon(
                                    Icons.clear,
                                    color: Colors.grey,
                                    size: 18,
                                  ),
                                  padding: EdgeInsets.zero,
                                  constraints: const BoxConstraints(
                                    minWidth: 32,
                                    minHeight: 32,
                                  ),
                                ),
                              
                              // Search button (explicit search trigger)
                              Container(
                                width: 36,
                                height: 36,
                                margin: const EdgeInsets.only(right: 8),
                                decoration: BoxDecoration(
                                  gradient: const LinearGradient(
                                    colors: [Color(0xFFFF8000), Color(0xFFFF6B35)],
                                  ),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: IconButton(
                                  onPressed: () {
                                    HapticFeedback.lightImpact();
                                    _performExplicitSearch();
                                  },
                                  icon: const Icon(
                                    Icons.search,
                                    color: Colors.white,
                                    size: 16,
                                  ),
                                  padding: EdgeInsets.zero,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            
            // Main content area
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Show search results if searching
                    if (_showSearchResults)
                      _buildSearchResults()
                    else ...[
                      // Section header for categories
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                        child: Row(
                          children: [
                            Container(
                              width: 4,
                              height: 24,
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(
                                  colors: [Color(0xFFFF8000), Color(0xFFFF6B35)],
                                ),
                                borderRadius: BorderRadius.circular(2),
                              ),
                            ),
                            const SizedBox(width: 12),
                            const Text(
                              'Shop by Category',
                              style: TextStyle(
                                fontSize: 22,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF002642),
                                letterSpacing: 0.5,
                              ),
                            ),
                            const Spacer(),
                            TextButton(
                              onPressed: () {},
                              child: const Text(
                                'View All',
                                style: TextStyle(
                                  color: Color(0xFFFF8000),
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                        // Categories section
                      SizedBox(
                        height: 180,
                        child: _isLoadingCategories
                            ? const Center(
                                child: CircularProgressIndicator(
                                  color: Color(0xFFFF8000),
                                ),
                              )
                            : _categories.isEmpty
                                ? const Center(
                                    child: Text(
                                      'No categories available',
                                      style: TextStyle(
                                        color: Colors.grey,
                                        fontSize: 16,
                                      ),
                                    ),
                                  )
                                : ListView.builder(
                                    scrollDirection: Axis.horizontal,
                                    physics: const BouncingScrollPhysics(),
                                    itemCount: _categories.length,
                                    itemBuilder: (context, index) {
                                      return _buildCategoryCard(_categories[index], index);
                                    },
                                  ),
                      ),
                      
                      // Section header for promotions
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
                        child: Row(
                          children: [
                            Container(
                              width: 4,
                              height: 24,
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(
                                  colors: [Color(0xFFFF8000), Color(0xFFFF6B35)],
                                ),
                                borderRadius: BorderRadius.circular(2),
                              ),
                            ),
                            const SizedBox(width: 12),
                            const Text(
                              'Special Offers',
                              style: TextStyle(
                                fontSize: 22,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF002642),
                                letterSpacing: 0.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                      
                      // Promotional images section
                      Container(
                        height: 200,
                        margin: const EdgeInsets.symmetric(vertical: 8),
                        child: ListView.builder(
                          scrollDirection: Axis.horizontal,
                          physics: const BouncingScrollPhysics(),
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          itemCount: _promotionalImages.length,
                          itemBuilder: (context, index) {
                            final promo = _promotionalImages[index];
                            return Container(
                              width: 320,
                              margin: const EdgeInsets.only(right: 16),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(20),
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withOpacity(0.1),
                                    blurRadius: 15,
                                    offset: const Offset(0, 8),
                                  ),
                                ],
                              ),
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(20),
                                child: Stack(
                                  fit: StackFit.expand,
                                  children: [
                                    // Background image
                                    Image.network(
                                      promo['image']!,
                                      fit: BoxFit.cover,
                                      loadingBuilder: (context, child, loadingProgress) {
                                        if (loadingProgress == null) return child;
                                        return Container(
                                          decoration: BoxDecoration(
                                            gradient: LinearGradient(
                                              colors: [
                                                Colors.grey.shade200,
                                                Colors.grey.shade100,
                                              ],
                                            ),
                                          ),
                                          child: Center(
                                            child: CircularProgressIndicator(
                                              value: loadingProgress.expectedTotalBytes != null
                                                  ? loadingProgress.cumulativeBytesLoaded /
                                                      loadingProgress.expectedTotalBytes!
                                                  : null,
                                              color: const Color(0xFFFF8000),
                                              strokeWidth: 3,
                                            ),
                                          ),
                                        );
                                      },
                                      errorBuilder: (context, error, stackTrace) {
                                        return Container(
                                          decoration: BoxDecoration(
                                            gradient: LinearGradient(
                                              colors: [
                                                Colors.grey.shade200,
                                                Colors.grey.shade100,
                                              ],
                                            ),
                                          ),
                                          child: const Center(
                                            child: Icon(
                                              Icons.image_not_supported_rounded,
                                              color: Colors.grey,
                                              size: 50,
                                            ),
                                          ),
                                        );
                                      },
                                    ),
                                    
                                    // Gradient overlay
                                    Container(
                                      decoration: BoxDecoration(
                                        gradient: LinearGradient(
                                          begin: Alignment.topCenter,
                                          end: Alignment.bottomCenter,
                                          colors: [
                                            Colors.transparent,
                                            Colors.black.withOpacity(0.7),
                                          ],
                                          stops: const [0.5, 1.0],
                                        ),
                                      ),
                                    ),
                                    
                                    // Text overlay
                                    Positioned(
                                      bottom: 20,
                                      left: 20,
                                      right: 20,
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            promo['title']!,
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontSize: 20,
                                              fontWeight: FontWeight.bold,
                                              letterSpacing: 0.5,
                                              shadows: [
                                                Shadow(
                                                  offset: Offset(0, 2),
                                                  blurRadius: 4,
                                                  color: Colors.black54,
                                                ),
                                              ],
                                            ),
                                          ),
                                          const SizedBox(height: 6),
                                          Text(
                                            promo['subtitle']!,
                                            style: TextStyle(
                                              color: Colors.white.withOpacity(0.9),
                                              fontSize: 14,
                                              fontWeight: FontWeight.w400,
                                              shadows: const [
                                                Shadow(
                                                  offset: Offset(0, 1),
                                                  blurRadius: 2,
                                                  color: Colors.black54,
                                                ),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    
                                    // Tap detector
                                    Material(
                                      color: Colors.transparent,
                                      child: InkWell(
                                        borderRadius: BorderRadius.circular(20),
                                        onTap: () {
                                          HapticFeedback.lightImpact();
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            SnackBar(
                                              content: Text('Exploring ${promo['title']}'),
                                              duration: const Duration(seconds: 2),
                                              backgroundColor: const Color(0xFFFF8000),
                                              behavior: SnackBarBehavior.floating,
                                              shape: RoundedRectangleBorder(
                                                borderRadius: BorderRadius.circular(12),
                                              ),
                                            ),
                                          );
                                        },
                                        child: Container(),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                      
                      // Featured products section
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
                        child: Row(
                          children: [
                            Container(
                              width: 4,
                              height: 24,
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(
                                  colors: [Color(0xFFFF8000), Color(0xFFFF6B35)],
                                ),
                                borderRadius: BorderRadius.circular(2),
                              ),
                            ),
                            const SizedBox(width: 12),
                            const Text(
                              'Featured Products',
                              style: TextStyle(
                                fontSize: 22,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF002642),
                                letterSpacing: 0.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                      
                      // Featured products placeholder
                      Container(
                        height: 300,
                        margin: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.05),
                              blurRadius: 15,
                              offset: const Offset(0, 8),
                            ),
                          ],
                        ),
                        child: Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Container(
                                width: 80,
                                height: 80,
                                decoration: BoxDecoration(
                                  gradient: const LinearGradient(
                                    colors: [Color(0xFFFF8000), Color(0xFFFF6B35)],
                                  ),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: const Icon(
                                  Icons.shopping_bag_rounded,
                                  color: Colors.white,
                                  size: 40,
                                ),
                              ),
                              const SizedBox(height: 16),
                              const Text(
                                'Featured products will be displayed here',
                                style: TextStyle(
                                  color: Colors.grey,
                                  fontSize: 16,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                              const SizedBox(height: 8),
                              const Text(
                                'Use the search bar above to find products',
                                style: TextStyle(
                                  color: Colors.grey,
                                  fontSize: 14,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ],
        ),
        
        // Bottom navigation bar
        bottomNavigationBar: Container(
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF002642), Color(0xFF1a365d)],
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.1),
                blurRadius: 10,
                offset: const Offset(0, -5),
              ),
            ],
          ),
          child: BottomNavigationBar(
            backgroundColor: Colors.transparent,
            type: BottomNavigationBarType.fixed,
            selectedItemColor: const Color(0xFFFF8000),
            unselectedItemColor: Colors.white.withOpacity(0.6),
            currentIndex: _selectedIndex,
            elevation: 0,
            selectedLabelStyle: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 12,
            ),
            unselectedLabelStyle: const TextStyle(
              fontWeight: FontWeight.w400,
              fontSize: 11,
            ),
            onTap: (index) {
              setState(() {
                _selectedIndex = index;
              });
              HapticFeedback.lightImpact();
            },
            items: const [
              BottomNavigationBarItem(
                icon: Icon(Icons.home_rounded),
                label: 'Home',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.person_rounded),
                label: 'You',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.shopping_cart_rounded),
                label: 'Cart',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.menu_rounded),
                label: 'Menu',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

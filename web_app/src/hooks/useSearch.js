import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearch } from '../context/SearchContext';
import { debounce } from '../utils/searchUtils';

/**
 * Hook for managing search input with debounced suggestions
 * @param {number} debounceDelay - Delay for debouncing in milliseconds
 * @returns {Object} Search input state and handlers
 */
export function useSearchInput(debounceDelay = 300) {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const { getSearchSuggestions, clearSuggestions, suggestions, suggestionsLoading, query } = useSearch();

  // Sync input value with search context query
  useEffect(() => {
    if (query !== inputValue) {
      setInputValue(query);
    }
  }, [query]);

  // Debounced function for getting suggestions
  const debouncedGetSuggestions = useCallback(
    debounce((query) => {
      getSearchSuggestions(query);
    }, debounceDelay),
    [getSearchSuggestions, debounceDelay]
  );

  // Handle input change
  const handleInputChange = useCallback((value) => {
    setInputValue(value);
    if (value.trim().length >= 2) {
      debouncedGetSuggestions(value.trim());
    } else {
      clearSuggestions();
    }
  }, [debouncedGetSuggestions, clearSuggestions]);

  // Handle input focus
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    if (inputValue.trim().length >= 2) {
      getSearchSuggestions(inputValue.trim());
    }
  }, [inputValue, getSearchSuggestions]);

  // Handle input blur
  const handleBlur = useCallback(() => {
    // Delay clearing focus to allow for suggestion clicks
    setTimeout(() => {
      setIsFocused(false);
    }, 200);
  }, []);

  // Clear input
  const clearInput = useCallback(() => {
    setInputValue('');
    clearSuggestions();
  }, [clearSuggestions]);

  return {
    inputValue,
    setInputValue,
    isFocused,
    suggestions,
    suggestionsLoading,
    handleInputChange,
    handleFocus,
    handleBlur,
    clearInput,
    showSuggestions: isFocused && suggestions.length > 0
  };
}

/**
 * Hook for managing pagination
 * @returns {Object} Pagination state and handlers
 */
export function usePagination() {
  const { 
    currentPage, 
    totalPages, 
    totalCount, 
    itemsPerPage,
    hasNextPage, 
    hasPrevPage,
    setPage,
    performSearch 
  } = useSearch();

  // Go to specific page
  const goToPage = useCallback((page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      setPage(page);
      performSearch({ page });
    }
  }, [currentPage, totalPages, setPage, performSearch]);

  // Go to next page
  const goToNextPage = useCallback(() => {
    if (hasNextPage) {
      goToPage(currentPage + 1);
    }
  }, [hasNextPage, currentPage, goToPage]);

  // Go to previous page
  const goToPrevPage = useCallback(() => {
    if (hasPrevPage) {
      goToPage(currentPage - 1);
    }
  }, [hasPrevPage, currentPage, goToPage]);

  // Go to first page
  const goToFirstPage = useCallback(() => {
    if (currentPage !== 1) {
      goToPage(1);
    }
  }, [currentPage, goToPage]);

  // Go to last page
  const goToLastPage = useCallback(() => {
    if (currentPage !== totalPages) {
      goToPage(totalPages);
    }
  }, [currentPage, totalPages, goToPage]);

  return {
    currentPage,
    totalPages,
    totalCount,
    itemsPerPage,
    hasNextPage,
    hasPrevPage,
    goToPage,
    goToNextPage,
    goToPrevPage,
    goToFirstPage,
    goToLastPage
  };
}

/**
 * Hook for managing search filters
 * @returns {Object} Filter state and handlers
 */
export function useSearchFilters() {
  const { 
    category,
    minPrice,
    maxPrice,
    sortBy,
    minRating,
    categories,
    priceRange,
    searchMetadata,
    query,
    updateSearchParams,
    performSearch,
    resetSearch,
    setSearchMetadata
  } = useSearch();

  // Helper function to get all current filter values
  const getCurrentFilters = useCallback(() => {
    return {
      query: query || '',
      category: category || '',
      minPrice: minPrice || '',
      maxPrice: maxPrice || '',
      minRating: minRating || '',
      sortBy: sortBy || 'relevance'
    };
  }, [query, category, minPrice, maxPrice, minRating, sortBy]);

  // Update category filter
  const setCategory = useCallback((newCategory) => {
    const allFilters = {
      ...getCurrentFilters(),
      category: newCategory,
      page: 1
    };
    updateSearchParams(allFilters);
    performSearch(allFilters);
  }, [getCurrentFilters, updateSearchParams, performSearch]);

  // Update price range filter
  const setPriceRange = useCallback((min, max) => {
    const allFilters = {
      ...getCurrentFilters(),
      minPrice: min || '',
      maxPrice: max || '',
      page: 1
    };
    updateSearchParams(allFilters);
    performSearch(allFilters);
  }, [getCurrentFilters, updateSearchParams, performSearch]);

  // Update sort option
  const setSortBy = useCallback((newSortBy) => {
    const allFilters = {
      ...getCurrentFilters(),
      sortBy: newSortBy,
      page: 1
    };
    updateSearchParams(allFilters);
    performSearch(allFilters);
  }, [getCurrentFilters, updateSearchParams, performSearch]);

  // Update minimum rating filter
  const setMinRating = useCallback((rating) => {
    const allFilters = {
      ...getCurrentFilters(),
      minRating: rating || '',
      page: 1
    };
    updateSearchParams(allFilters);
    performSearch(allFilters);
  }, [getCurrentFilters, updateSearchParams, performSearch]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    resetSearch();
    setSearchMetadata(null);
  }, [resetSearch, setSearchMetadata]);

  // Clear specific filter
  const clearFilter = useCallback((filterType) => {
    const allFilters = getCurrentFilters();
    
    switch (filterType) {
      case 'category':
        allFilters.category = '';
        break;
      case 'price':
        allFilters.minPrice = '';
        allFilters.maxPrice = '';
        break;
      case 'rating':
        allFilters.minRating = '';
        break;
      case 'sort':
        allFilters.sortBy = 'relevance';
        break;
      default:
        return;
    }
    
    allFilters.page = 1;
    updateSearchParams(allFilters);
    performSearch(allFilters);
  }, [getCurrentFilters, updateSearchParams, performSearch]);

  return {
    category,
    minPrice,
    maxPrice,
    sortBy,
    minRating,
    categories,
    priceRange,
    searchMetadata,
    setCategory,
    setPriceRange,
    setSortBy,
    setMinRating,
    clearFilters,
    clearFilter
  };
}

/**
 * Hook for managing URL synchronization
 * @returns {Object} URL sync handlers
 */
export function useURLSync() {
  const { loadSearchFromURL, updateSearchParams } = useSearch();

  // Load search from URL on mount
  useEffect(() => {
    loadSearchFromURL();
  }, [loadSearchFromURL]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      loadSearchFromURL();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [loadSearchFromURL]);

  return {
    loadSearchFromURL
  };
}

/**
 * Hook for managing infinite scroll
 * @param {Object} options - Configuration options
 * @returns {Object} Infinite scroll state and handlers
 */
export function useInfiniteScroll(options = {}) {
  const {
    threshold = 100,
    enabled = true
  } = options;

  const [isLoading, setIsLoading] = useState(false);
  const { hasNextPage, currentPage, performSearch } = useSearch();
  const observerRef = useRef();

  // Load next page
  const loadNextPage = useCallback(async () => {
    if (!hasNextPage || isLoading) return;

    setIsLoading(true);
    try {
      await performSearch({ page: currentPage + 1 });
    } finally {
      setIsLoading(false);
    }
  }, [hasNextPage, isLoading, currentPage, performSearch]);

  // Intersection observer callback
  const handleIntersection = useCallback((entries) => {
    const [entry] = entries;
    if (entry.isIntersecting && enabled && hasNextPage && !isLoading) {
      loadNextPage();
    }
  }, [enabled, hasNextPage, isLoading, loadNextPage]);

  // Set up intersection observer
  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersection, {
      rootMargin: `${threshold}px`
    });

    const currentObserver = observerRef.current;
    if (currentObserver) {
      observer.observe(currentObserver);
    }

    return () => {
      if (currentObserver) {
        observer.unobserve(currentObserver);
      }
    };
  }, [handleIntersection, threshold]);

  return {
    observerRef,
    isLoading,
    hasNextPage,
    loadNextPage
  };
}

/**
 * Hook for managing local storage of search preferences
 * @returns {Object} Preference management functions
 */
export function useSearchPreferences() {
  const STORAGE_KEY = 'marketplace_search_preferences';

  // Load preferences from localStorage
  const loadPreferences = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Failed to load search preferences:', error);
      return {};
    }
  }, []);

  // Save preferences to localStorage
  const savePreferences = useCallback((preferences) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save search preferences:', error);
    }
  }, []);

  // Get specific preference
  const getPreference = useCallback((key, defaultValue = null) => {
    const preferences = loadPreferences();
    return preferences[key] !== undefined ? preferences[key] : defaultValue;
  }, [loadPreferences]);

  // Set specific preference
  const setPreference = useCallback((key, value) => {
    const preferences = loadPreferences();
    preferences[key] = value;
    savePreferences(preferences);
  }, [loadPreferences, savePreferences]);

  // Clear all preferences
  const clearPreferences = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear search preferences:', error);
    }
  }, []);

  return {
    loadPreferences,
    savePreferences,
    getPreference,
    setPreference,
    clearPreferences
  };
}

/**
 * Hook for handling keyboard navigation in search
 * @param {Array} items - Array of items to navigate
 * @param {Function} onSelect - Function called when item is selected
 * @returns {Object} Keyboard navigation state and handlers
 */
export function useKeyboardNavigation(items = [], onSelect = () => {}) {
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Handle keyboard events
  const handleKeyDown = useCallback((event) => {
    if (!items.length) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedIndex(prev => 
          prev < items.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : items.length - 1
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < items.length) {
          onSelect(items[selectedIndex], selectedIndex);
        }
        break;
      case 'Escape':
        setSelectedIndex(-1);
        break;
      default:
        break;
    }
  }, [items, selectedIndex, onSelect]);

  // Reset selection when items change
  useEffect(() => {
    setSelectedIndex(-1);
  }, [items]);

  return {
    selectedIndex,
    setSelectedIndex,
    handleKeyDown
  };
}

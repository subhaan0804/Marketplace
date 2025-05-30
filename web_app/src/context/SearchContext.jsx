import React, { createContext, useContext, useReducer, useCallback, useRef, useEffect } from 'react';
import searchService from '../services/searchService';
import { parseSearchURL, buildSearchURL } from '../utils/searchUtils';

// Search state management
const initialState = {
  // Search results
  products: [],
  totalCount: 0,
  currentPage: 1,
  totalPages: 0,
  
  // Search parameters
  query: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  sortBy: 'relevance',
  
  // UI state
  loading: false,
  error: null,
  suggestions: [],
  suggestionsLoading: false,
  
  // Metadata
  categories: [],
  priceRange: { min: 0, max: 1000 },
  
  // Pagination
  itemsPerPage: 12,
  hasNextPage: false,
  hasPrevPage: false
};

// Action types
const SEARCH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
  SET_SEARCH_PARAMS: 'SET_SEARCH_PARAMS',
  SET_SUGGESTIONS: 'SET_SUGGESTIONS',
  SET_SUGGESTIONS_LOADING: 'SET_SUGGESTIONS_LOADING',
  SET_CATEGORIES: 'SET_CATEGORIES',
  SET_PRICE_RANGE: 'SET_PRICE_RANGE',
  RESET_SEARCH: 'RESET_SEARCH',
  SET_PAGE: 'SET_PAGE'
};

// Reducer function
function searchReducer(state, action) {
  switch (action.type) {
    case SEARCH_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload, error: null };
      
    case SEARCH_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
      
    case SEARCH_ACTIONS.SET_SEARCH_RESULTS:
      return {
        ...state,
        products: action.payload.products,
        totalCount: action.payload.totalCount,
        totalPages: action.payload.totalPages,
        currentPage: action.payload.currentPage,
        hasNextPage: action.payload.hasNextPage,
        hasPrevPage: action.payload.hasPrevPage,
        loading: false,
        error: null
      };
      
    case SEARCH_ACTIONS.SET_SEARCH_PARAMS:
      return {
        ...state,
        ...action.payload,
        // Reset to page 1 when search params change (unless page is explicitly set)
        currentPage: action.payload.currentPage || 1
      };
      
    case SEARCH_ACTIONS.SET_SUGGESTIONS:
      return {
        ...state,
        suggestions: action.payload,
        suggestionsLoading: false
      };
      
    case SEARCH_ACTIONS.SET_SUGGESTIONS_LOADING:
      return { ...state, suggestionsLoading: action.payload };
      
    case SEARCH_ACTIONS.SET_CATEGORIES:
      return { ...state, categories: action.payload };
      
    case SEARCH_ACTIONS.SET_PRICE_RANGE:
      return { ...state, priceRange: action.payload };
      
    case SEARCH_ACTIONS.SET_PAGE:
      return { ...state, currentPage: action.payload };
      
    case SEARCH_ACTIONS.RESET_SEARCH:
      return {
        ...initialState,
        categories: state.categories,
        priceRange: state.priceRange
      };
      
    default:
      return state;
  }
}

// Create context
const SearchContext = createContext();

// Context provider component
export function SearchProvider({ children }) {
  const [state, dispatch] = useReducer(searchReducer, initialState);
  const stateRef = useRef(state);
  const currentSearchRef = useRef(null); // Track current search request

  // Keep ref in sync with state
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Initialize search data (categories and price range)
  const initializeSearch = useCallback(async () => {
    try {
      const [categoriesData, priceRangeData] = await Promise.all([
        searchService.getCategories(),
        searchService.getPriceRange()
      ]);
      
      dispatch({ type: SEARCH_ACTIONS.SET_CATEGORIES, payload: categoriesData });
      dispatch({ type: SEARCH_ACTIONS.SET_PRICE_RANGE, payload: priceRangeData });
    } catch (error) {
      console.error('Failed to initialize search data:', error);
    }  }, []);
  // Perform search
  const performSearch = useCallback(async (searchParams = {}) => {
    // Use ref to get latest state without dependencies
    const currentState = stateRef.current;
    
    // Prevent concurrent searches
    if (currentState.loading) {
      return;
    }

    // Build params with current state and overrides
    const params = {
      query: currentState.query,
      category: currentState.category,
      minPrice: currentState.minPrice,
      maxPrice: currentState.maxPrice,
      sortBy: currentState.sortBy,
      page: currentState.currentPage,
      limit: currentState.itemsPerPage,
      ...searchParams // Override with new params
    };

    // Create a unique key for this search to prevent duplicates
    const searchKey = JSON.stringify(params);
    
    // Cancel previous search if it's the same request
    if (currentSearchRef.current === searchKey) {
      return;
    }
      currentSearchRef.current = searchKey;

    // Update search params first
    dispatch({ 
      type: SEARCH_ACTIONS.SET_SEARCH_PARAMS, 
      payload: searchParams 
    });
    
    // Set loading state separately
    dispatch({ 
      type: SEARCH_ACTIONS.SET_LOADING, 
      payload: true 
    });

    try {
      const results = await searchService.searchProducts(params);
      
      dispatch({
        type: SEARCH_ACTIONS.SET_SEARCH_RESULTS,
        payload: {
          products: results.products,
          totalCount: results.pagination.totalProducts, // Fix: use totalProducts from backend
          totalPages: results.pagination.totalPages,
          currentPage: results.pagination.currentPage,
          hasNextPage: results.pagination.hasNextPage,
          hasPrevPage: results.pagination.hasPrevPage
        }
      });

      // Update URL
      const url = buildSearchURL(params);
      window.history.pushState({}, '', url);
      
    } catch (error) {
      dispatch({ type: SEARCH_ACTIONS.SET_ERROR, payload: error.message });
    } finally {
      // Clear the current search key
      currentSearchRef.current = null;
    }
  }, []); // No dependencies to prevent re-creation

  // Update search parameters
  const updateSearchParams = useCallback((params) => {
    dispatch({ type: SEARCH_ACTIONS.SET_SEARCH_PARAMS, payload: params });
  }, []);

  // Get search suggestions
  const getSearchSuggestions = useCallback(async (query) => {
    if (!query || query.length < 2) {
      dispatch({ type: SEARCH_ACTIONS.SET_SUGGESTIONS, payload: [] });
      return;
    }

    dispatch({ type: SEARCH_ACTIONS.SET_SUGGESTIONS_LOADING, payload: true });

    try {
      const suggestions = await searchService.getSearchSuggestions(query);
      dispatch({ type: SEARCH_ACTIONS.SET_SUGGESTIONS, payload: suggestions });
    } catch (error) {
      console.error('Failed to get suggestions:', error);
      dispatch({ type: SEARCH_ACTIONS.SET_SUGGESTIONS, payload: [] });
    }
  }, []);  // Load search from URL
  const loadSearchFromURL = useCallback(() => {
    const urlParams = parseSearchURL();
    if (Object.keys(urlParams).length > 0) {
      // Only call performSearch since it now handles updating params internally
      performSearch(urlParams);
    } else {
      // If no URL parameters, perform a default search to show all products
      performSearch({ query: '', page: 1 });
    }
  }, [performSearch]);

  // Set page
  const setPage = useCallback((page) => {
    dispatch({ type: SEARCH_ACTIONS.SET_PAGE, payload: page });
  }, []);

  // Reset search
  const resetSearch = useCallback(() => {
    dispatch({ type: SEARCH_ACTIONS.RESET_SEARCH });
    window.history.pushState({}, '', window.location.pathname);
  }, []);

  // Clear suggestions
  const clearSuggestions = useCallback(() => {
    dispatch({ type: SEARCH_ACTIONS.SET_SUGGESTIONS, payload: [] });
  }, []);

  const value = {
    // State
    ...state,
    
    // Actions
    initializeSearch,
    performSearch,
    updateSearchParams,
    getSearchSuggestions,
    loadSearchFromURL,
    setPage,
    resetSearch,
    clearSuggestions
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
}

// Custom hook to use search context
export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
}

export default SearchContext;

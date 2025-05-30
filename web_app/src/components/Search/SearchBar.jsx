import React, { useState, useRef, useEffect } from 'react';
import { useSearch } from '../../context/SearchContext';
import { useSearchInput, useKeyboardNavigation } from '../../hooks/useSearch';
import { SEARCH_CONFIG, KEYS } from '../../constants/searchConstants';
import './SearchBar.css';

const SearchBar = ({ className = '', placeholder = 'Find It...' }) => {
  const {
    inputValue,
    setInputValue,
    isFocused,
    suggestions,
    suggestionsLoading,
    handleInputChange,
    handleFocus,
    handleBlur,
    clearInput,
    showSuggestions
  } = useSearchInput(SEARCH_CONFIG.DEBOUNCE_DELAY);
  const {
    performSearch,
    loading
  } = useSearch();

  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef(null);
  const inputRef = useRef(null);

  // Keyboard navigation for suggestions
  const {
    selectedIndex,
    handleKeyDown: handleSuggestionKeyDown
  } = useKeyboardNavigation(suggestions, handleSuggestionSelect);

  // Show/hide dropdown based on focus and suggestions
  useEffect(() => {
    setShowDropdown(isFocused && (showSuggestions || suggestionsLoading));
  }, [isFocused, showSuggestions, suggestionsLoading]);  // Handle search submission
  const handleSubmit = (searchQuery = inputValue) => {
    const trimmedQuery = searchQuery.trim();
    
    if (!trimmedQuery) {
      // If empty query, clear search parameters and show all products
      performSearch({
        query: '',
        page: 1 
      });
    } else {
      // Perform search with updated query and reset to page 1
      performSearch({
        query: trimmedQuery,
        page: 1 
      });
    }

    // Clear suggestions and blur input
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  // Handle input change
  const handleInputValueChange = (e) => {
    const value = e.target.value;
    handleInputChange(value);
  };

  // Handle suggestion selection
  function handleSuggestionSelect(suggestion) {
    const searchQuery = typeof suggestion === 'string' ? suggestion : suggestion.text || suggestion.query;
    setInputValue(searchQuery);
    handleSubmit(searchQuery);
  }

  // Handle keyboard events
  const handleKeyDown = (e) => {
    if (showDropdown && suggestions.length > 0) {
      handleSuggestionKeyDown(e);
    }

    if (e.key === KEYS.ENTER) {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        handleSuggestionSelect(suggestions[selectedIndex]);
      } else {
        handleSubmit();
      }
    } else if (e.key === KEYS.ESCAPE) {
      setShowDropdown(false);
      inputRef.current?.blur();
    }
  };

  // Handle clear button click
  const handleClear = () => {
    clearInput();
    inputRef.current?.focus();
  };

  // Handle form submission
  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSubmit();
  };

  const handleSearch = (searchTerm = inputValue) => {
    if (searchTerm.trim()) {
      // Include all current filters when performing search
      const searchParams = {
        query: searchTerm.trim(),
        category: category || '',
        minPrice: minPrice || '',
        maxPrice: maxPrice || '',
        minRating: minRating || '',
        sortBy: sortBy || 'relevance',
        page: 1
      };
      
      updateSearchParams(searchParams);
      performSearch(searchParams);
      
      if (onSearch) {
        onSearch(searchTerm.trim());
      }
    }
  };

  return (
    <div 
      className={`search-bar ${className}`}
      ref={searchContainerRef}
    >
      <form onSubmit={handleFormSubmit} className="search-form">
        <div className="search-input-container">
          {/* Search Icon */}
          <div className="search-icon">
            <img src="/search-icon.svg" alt="Search" />
          </div>

          {/* Search Input */}
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputValueChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="search-input"
            autoComplete="off"
            spellCheck="false"
            maxLength={SEARCH_CONFIG.MAX_QUERY_LENGTH}
          />

          {/* Clear Button */}
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              className="search-clear"
              aria-label="Clear search"
            >
              ×
            </button>
          )}

          {/* Loading Indicator */}
          {(loading || suggestionsLoading) && (
            <div className="search-loading">
              <div className="loading-spinner"></div>
            </div>
          )}
        </div>
      </form>

      {/* Suggestions Dropdown */}
      {showDropdown && (
        <div className="search-suggestions">
          {suggestionsLoading && (
            <div className="suggestion-loading">
              <div className="loading-spinner"></div>
              <span>Loading suggestions...</span>
            </div>
          )}

          {!suggestionsLoading && suggestions.length > 0 && (
            <ul className="suggestions-list">
              {suggestions.map((suggestion, index) => {
                const suggestionText = typeof suggestion === 'string' 
                  ? suggestion 
                  : suggestion.text || suggestion.query || '';

                return (
                  <li
                    key={index}
                    className={`suggestion-item ${
                      index === selectedIndex ? 'selected' : ''
                    }`}
                    onClick={() => handleSuggestionSelect(suggestion)}
                    onMouseEnter={() => {
                      // Optional: Update selected index on hover
                    }}
                  >
                    <div className="suggestion-icon">
                      <img src="/search-icon.svg" alt="" />
                    </div>
                    <span className="suggestion-text">{suggestionText}</span>
                  </li>
                );
              })}
            </ul>
          )}

          {!suggestionsLoading && suggestions.length === 0 && inputValue.trim().length >= SEARCH_CONFIG.MIN_QUERY_LENGTH && (
            <div className="no-suggestions">
              <span>No suggestions found</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;

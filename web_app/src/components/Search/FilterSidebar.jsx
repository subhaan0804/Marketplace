import React, { useState, useEffect } from 'react';
import { useSearch } from '../../context/SearchContext';
import { useSearchFilters } from '../../hooks/useSearch';
import './FilterSidebar.css';

const FilterSidebar = () => {
  const {
    categories,
    priceRange,
    category,
    minPrice,
    maxPrice,
    sortBy,
    minRating,
    searchMetadata,
    performSearch
  } = useSearch();

  const {
    setCategory,
    setPriceRange,
    setSortBy,
    setMinRating,
    clearFilters
  } = useSearchFilters();

  const [localMinPrice, setLocalMinPrice] = useState(minPrice || '');
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice || '');  const [backendPriceRange, setBackendPriceRange] = useState({ min: 0, max: 1000 });
  const [hoveredRating, setHoveredRating] = useState(0);

  // Update price range from search metadata
  useEffect(() => {
    if (searchMetadata?.priceRange) {
      const { min, max } = searchMetadata.priceRange;
      setBackendPriceRange({ min, max });
      
      setLocalMinPrice(minPrice || '');
      setLocalMaxPrice(maxPrice || '');
    }
  }, [searchMetadata, minPrice, maxPrice]);

  // Handle category change
  const handleCategoryChange = (selectedCategory) => {
    setCategory(selectedCategory === 'all' ? '' : selectedCategory);
  };

  // Handle price range apply
  const handlePriceApply = () => {
    setPriceRange(
      localMinPrice ? parseInt(localMinPrice) : '',
      localMaxPrice ? parseInt(localMaxPrice) : ''
    );
  };

  // Handle sort change
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };
  // Check if any filters are applied
  const hasActiveFilters = () => {
    return category || 
           minPrice || 
           maxPrice || 
           (sortBy && sortBy !== 'relevance') || 
           minRating;
  };  // Clear all filters and show all products
  const handleClearAll = () => {
    // Clear local state immediately
    setLocalMinPrice('');
    setLocalMaxPrice('');
    
    // Perform search with all filters cleared (preserves current search query)
    performSearch({ 
      category: '', 
      minPrice: '', 
      maxPrice: '', 
      sortBy: 'relevance', 
      minRating: '',
      page: 1 
    });
  };

  // Clear price filter only
  const handleClearPrice = () => {
    setPriceRange('', '');
    setLocalMinPrice('');
    setLocalMaxPrice('');
  };

  // Handle rating filter change
  const handleRatingChange = (rating) => {
    // If clicking the same rating, clear it; otherwise set new rating
    if (minRating == rating) {
      setMinRating('');
    } else {
      setMinRating(rating);
    }
  };

  return (
    <div className="filter-sidebar">      <div className="filter-header">
        <h3>Filters</h3>
        {hasActiveFilters() && (
          <button 
            className="clear-filters-btn"
            onClick={handleClearAll}
          >
            Clear All
          </button>
        )}
      </div>

      {/* Sort By Filter */}
      <div className="filter-section">
        <h4>Sort By</h4>
        <select 
          value={sortBy} 
          onChange={handleSortChange}
          className="sort-select"
        >
          <option value="relevance">Relevance</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      {/* Category Filter */}
      <div className="filter-section">
        <h4>Categories</h4>
        <select 
          value={category || 'all'} 
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="category-select"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Rating Filter */}
      <div className="filter-section">
        <h4>Minimum Rating</h4>
        <div className="star-rating-filter">
          <div 
            className="stars-row"
            onMouseLeave={() => setHoveredRating(0)}
          >
            {[1, 2, 3, 4, 5].map((starNumber) => (
              <span 
                key={starNumber}
                className={`star-clickable ${
                  (hoveredRating > 0 && starNumber <= hoveredRating) || 
                  (hoveredRating === 0 && minRating && starNumber <= minRating) 
                    ? 'filled' : 'empty'
                }`}
                onClick={() => handleRatingChange(starNumber)}
                onMouseEnter={() => setHoveredRating(starNumber)}
              >
                ★
              </span>
            ))}
          </div>
          {minRating && (
            <div className="rating-clear">
              <button 
                className="clear-rating-btn"
                onClick={() => setMinRating('')}
              >
                Clear Rating
              </button>
            </div>
          )}
        </div>
      </div>      {/* Price Range Filter */}
      <div className="filter-section">
        <h4>Price Range</h4>
        <div className="price-range">
          <div className="price-inputs">
            <div className="price-input-group">
              <label htmlFor="min-price">Min Price</label>
              <input
                id="min-price"
                type="number"
                placeholder={`₹${backendPriceRange.min}`}
                value={localMinPrice}
                min={backendPriceRange.min}
                max={backendPriceRange.max}
                onChange={(e) => setLocalMinPrice(e.target.value)}
                className="price-input"
              />
            </div>
            
            <div className="price-input-group">
              <label htmlFor="max-price">Max Price</label>
              <input
                id="max-price"
                type="number"
                placeholder={`₹${backendPriceRange.max}`}
                value={localMaxPrice}
                min={backendPriceRange.min}
                max={backendPriceRange.max}
                onChange={(e) => setLocalMaxPrice(e.target.value)}
                className="price-input"
              />
            </div>
          </div>
          
          <div className="price-buttons">
            <button 
              className="apply-price-btn"
              onClick={handlePriceApply}
            >
              Apply Price Filter
            </button>
            {(localMinPrice || localMaxPrice || minPrice || maxPrice) && (
              <button 
                className="clear-price-btn"
                onClick={handleClearPrice}
              >
                Clear Price
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterSidebar;

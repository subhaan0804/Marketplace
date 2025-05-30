import React, { useState } from 'react';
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
    sortBy
  } = useSearch();

  const {
    setCategory,
    setPriceRange,
    setSortBy,
    clearFilters
  } = useSearchFilters();

  const [localMinPrice, setLocalMinPrice] = useState(minPrice || '');
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice || '');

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

  // Clear all filters
  const handleClearAll = () => {
    clearFilters();
    setLocalMinPrice('');
    setLocalMaxPrice('');
  };

  return (
    <div className="filter-sidebar">
      <div className="filter-header">
        <h3>Filters</h3>
        <button 
          className="clear-filters-btn"
          onClick={handleClearAll}
        >
          Clear All
        </button>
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
          <option value="price_low_high">Price: Low to High</option>
          <option value="price_high_low">Price: High to Low</option>
          <option value="rating">Rating</option>
          <option value="newest">Newest</option>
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

      {/* Price Range Filter */}
      <div className="filter-section">
        <h4>Price Range</h4>
        <div className="price-range">
          <div className="price-inputs">
            <input
              type="number"
              placeholder="Min"
              value={localMinPrice}
              onChange={(e) => setLocalMinPrice(e.target.value)}
              className="price-input"
            />
            <span className="price-separator">to</span>
            <input
              type="number"
              placeholder="Max"
              value={localMaxPrice}
              onChange={(e) => setLocalMaxPrice(e.target.value)}
              className="price-input"
            />
          </div>
          <button 
            className="apply-price-btn"
            onClick={handlePriceApply}
          >
            Apply
          </button>
          
          {priceRange && (
            <div className="price-range-info">
              <small>Range: ${priceRange.min} - ${priceRange.max}</small>
            </div>
          )}
        </div>
      </div>

      {/* Active Filters */}
      {(category || minPrice || maxPrice) && (
        <div className="filter-section">
          <h4>Active Filters</h4>
          <div className="active-filters">
            {category && (
              <span className="filter-tag">
                Category: {category}
                <button onClick={() => handleCategoryChange('all')}>×</button>
              </span>
            )}
            {(minPrice || maxPrice) && (
              <span className="filter-tag">
                Price: ${minPrice || 0} - ${maxPrice || '∞'}
                <button onClick={() => setPriceRange('', '')}>×</button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterSidebar;

import React, { useEffect } from 'react';
import { useSearch } from '../../context/SearchContext';

/**
 * Test component to verify search infrastructure
 * This component demonstrates basic usage of the search context
 */
function SearchInfrastructureTest() {
  const {
    // State
    products,
    totalCount,
    loading,
    error,
    categories,
    priceRange,
    
    // Actions
    initializeSearch,
    performSearch,
    updateSearchParams
  } = useSearch();

  // Initialize search data on mount
  useEffect(() => {
    console.log('Initializing search infrastructure...');
    initializeSearch();
  }, [initializeSearch]);

  // Test basic search functionality
  const handleTestSearch = () => {
    console.log('Testing search functionality...');
    updateSearchParams({ query: 'test' });
    performSearch({ query: 'test', limit: 5 });
  };

  // Test category filter
  const handleTestCategoryFilter = () => {
    if (categories.length > 0) {
      const firstCategory = categories[0];
      console.log('Testing category filter:', firstCategory);
      updateSearchParams({ category: firstCategory.name });
      performSearch({ category: firstCategory.name, limit: 5 });
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>Search Infrastructure Test</h3>
      
      <div style={{ marginBottom: '20px' }}>
        <h4>Status:</h4>
        <p>Loading: {loading ? 'Yes' : 'No'}</p>
        <p>Error: {error || 'None'}</p>
        <p>Total Products: {totalCount}</p>
        <p>Categories Loaded: {categories.length}</p>
        <p>Price Range: ${priceRange.min} - ${priceRange.max}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h4>Test Actions:</h4>
        <button 
          onClick={handleTestSearch}
          style={{ marginRight: '10px', padding: '5px 10px' }}
          disabled={loading}
        >
          Test Search
        </button>
        <button 
          onClick={handleTestCategoryFilter}
          style={{ marginRight: '10px', padding: '5px 10px' }}
          disabled={loading || categories.length === 0}
        >
          Test Category Filter
        </button>
      </div>

      {categories.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h4>Available Categories:</h4>
          <ul>
            {categories.slice(0, 5).map((category, index) => (
              <li key={index}>{category.name || category}</li>
            ))}
            {categories.length > 5 && <li>... and {categories.length - 5} more</li>}
          </ul>
        </div>
      )}

      {products.length > 0 && (
        <div>
          <h4>Search Results ({products.length} products):</h4>
          <ul>
            {products.slice(0, 3).map((product, index) => (
              <li key={product._id || index}>
                {product.name} - ${product.price}
              </li>
            ))}
            {products.length > 3 && <li>... and {products.length - 3} more</li>}
          </ul>
        </div>
      )}

      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <p>This test component verifies that:</p>
        <ul>
          <li>SearchContext is properly initialized</li>
          <li>API calls can be made through searchService</li>
          <li>State updates work correctly</li>
          <li>Categories and price range are loaded</li>
          <li>Search functionality responds to user actions</li>
        </ul>
      </div>
    </div>
  );
}

export default SearchInfrastructureTest;

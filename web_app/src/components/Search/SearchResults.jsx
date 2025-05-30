import React from 'react';
import { useSearch } from '../../context/SearchContext';
import { formatPrice, formatProductCount } from '../../utils/searchUtils';
import FilterSidebar from './FilterSidebar';
import './SearchResults.css';

const SearchResults = () => {  const {
    products,
    totalCount,
    currentPage,
    totalPages,
    loading,
    error,
    query,
    category,
    minPrice,
    maxPrice,
    sortBy,
    performSearch
  } = useSearch();

  if (loading) {
    return (
      <div className="search-results-container">
        <div className="search-loading">
          <div className="loading-spinner"></div>
          <p>Searching for products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="search-results-container">
        <div className="search-error">
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!loading && products.length === 0 && query) {
    return (
      <div className="search-results-container">
        <div className="no-results">
          <h3>No products found</h3>
          <p>We couldn't find any products matching "{query}"</p>
          <p>Try adjusting your search terms or filters</p>
        </div>
      </div>
    );
  }
  return (
    <div className="search-results-container">
      {/* Only show layout with sidebar when we have search results or are actively searching */}
      {(query || products.length > 0) && (
        <div className="search-layout">
          {/* Filter Sidebar */}
          <FilterSidebar />
          
          {/* Main Content Area */}
          <div className="search-content">
            {query && (
              <div className="search-summary">
                <h2>Search Results</h2>
                <p>
                  {formatProductCount(totalCount || products.length)} found
                  {query && ` for "${query}"`}
                  {category && category !== 'all' && ` in ${category}`}
                </p>
              </div>
            )}

            {products.length > 0 && (
              <div className="products-grid">
                {products.map((product) => (
                  <div key={product._id} className="product-card">
                    {product.images && product.images.length > 0 && (
                      <div className="product-image">
                        <img 
                          src={product.images[0]} 
                          alt={product.name}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-price">{formatPrice(product.price)}</p>
                      <div className="product-meta">
                        {product.category && (
                          <span className="product-category">{product.category}</span>
                        )}
                        {product.rating && (
                          <span className={`product-rating ${
                            product.rating <= 2 ? 'poor' : 
                            product.rating < 4 ? 'average' : 
                            'excellent'
                          }`}>
                            {[...Array(5)].map((_, index) => (
                              <span 
                                key={index} 
                                className={`star ${index < Math.round(product.rating) ? 'filled' : ''}`}
                              >
                                ★
                              </span>
                            ))}
                            <span className="rating-number">
                              {product.rating.toFixed(1)}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}            {totalPages > 1 && (
              <nav className="pagination" aria-label="Product search results pages">
                <p>Page {currentPage} of {totalPages}</p>
                <div className="pagination-controls">
                  <button 
                    onClick={() => performSearch({ page: currentPage - 1 })}
                    disabled={currentPage === 1}
                    aria-label="Go to previous page"
                  >
                    Previous
                  </button>
                  <button 
                    onClick={() => performSearch({ page: currentPage + 1 })}
                    disabled={currentPage === totalPages}
                    aria-label="Go to next page"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResults;

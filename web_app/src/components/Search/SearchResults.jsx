import React from 'react';
import { useSearch } from '../../context/SearchContext';
import { formatProductCount } from '../../utils/searchUtils';
import FilterSidebar from './FilterSidebar';
import ProductCard from './ProductCard';
import './SearchResults.css';

const SearchResults = () => {
  const {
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
    performSearch  } = useSearch();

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
  }  return (
    <div className="search-results-container">
      <div className="search-layout">
        {/* Filter Sidebar */}
        <FilterSidebar />
        
        {/* Main Content Area */}
        <div className="search-content">
          {products.length > 0 && (
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <div className="pagination-controls-new">
                {/* Previous Button */}
                <button
                  onClick={() => performSearch({ page: currentPage - 1 })}
                  disabled={currentPage === 1}
                  className="pagination-btn prev-btn"
                  title="Previous page"
                >
                  ←
                </button>
                  {/* Page Number Buttons */}
                {(() => {
                  const generatePageNumbers = (current, total, maxVisible = 3) => {
                    if (total <= maxVisible + 1) {
                      // If total pages is small, show all pages
                      return Array.from({ length: total }, (_, i) => i + 1);
                    }
                    
                    // Always show first 3 pages or current page area
                    if (current <= 3) {
                      return [1, 2, 3];
                    } else if (current >= total - 2) {
                      // If near the end, show last 3 pages
                      return [total - 2, total - 1, total];
                    } else {
                      // Show current page and one on each side
                      return [current - 1, current, current + 1];
                    }
                  };
                  
                  const pageNumbers = generatePageNumbers(currentPage, totalPages);
                  const shouldShowEllipsis = totalPages > 4 && pageNumbers[pageNumbers.length - 1] < totalPages - 1;
                  const shouldShowLastPage = totalPages > 4 && !pageNumbers.includes(totalPages);
                  
                  return (
                    <>
                      {/* Numbered Page Buttons */}
                      {pageNumbers.map((pageNum) => (
                        <button
                          key={pageNum}
                          onClick={() => performSearch({ page: pageNum })}
                          className={`pagination-btn page-btn ${pageNum === currentPage ? 'active' : ''}`}
                          title={`Go to page ${pageNum}`}
                        >
                          {pageNum}
                        </button>
                      ))}
                      
                      {/* Ellipsis and Last Page Button */}
                      {shouldShowEllipsis && (
                        <span className="pagination-ellipsis">...</span>
                      )}
                      
                      {shouldShowLastPage && (
                        <button
                          onClick={() => performSearch({ page: totalPages })}
                          className="pagination-btn page-btn"
                          title="Go to last page"
                        >
                          {totalPages}
                        </button>
                      )}
                    </>
                  );
                })()}
                
                {/* Next Button */}
                <button
                  onClick={() => performSearch({ page: currentPage + 1 })}
                  disabled={currentPage === totalPages}
                  className="pagination-btn next-btn"
                  title="Next page"
                >
                  →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;

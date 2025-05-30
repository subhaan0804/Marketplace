import React, { useState, useRef, useEffect } from 'react';
import './CategoryBar.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearch } from '../../context/SearchContext';

const CategoryBar = () => {
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);  const [activeCategory, setActiveCategory] = useState('all');
  const scrollContainerRef = useRef(null);
  const { performSearch, category } = useSearch();
    // Sync the active category with the search context's category
  useEffect(() => {
    if (category) {
      setActiveCategory(category);
    } else {
      setActiveCategory('all');
    }
  }, [category]);

  // Get categories from SearchContext and map them with icons
  const { categories: backendCategories } = useSearch();
  
  // Category icon mapping based on backend categories
  const categoryIcons = {
    'Electronics': '📱',
    'Sports': '⚽',
    'Books': '📚',
    'Home': '🏠',
    'Beauty': '💄',
    'Food': '🍕'
  };
  
  // Build categories array with backend data
  const categories = [
    { id: 'all', name: 'All Categories', icon: '🛒' },
    ...backendCategories.map(cat => ({
      id: cat,
      name: cat,
      icon: categoryIcons[cat] || '📦' // Default icon if not mapped
    }))
  ];const checkScrollButtons = () => {
    const container = scrollContainerRef.current;
    if (container) {
      setShowLeftArrow(container.scrollLeft > 0);
      setShowRightArrow(
        container.scrollLeft < container.scrollWidth - container.clientWidth
      );
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollButtons);
      window.addEventListener('resize', checkScrollButtons);
      
      return () => {
        container.removeEventListener('scroll', checkScrollButtons);
        window.removeEventListener('resize', checkScrollButtons);
      };
    }
  }, []);

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 600;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };  const handleCategoryClick = (categoryId) => {
    setActiveCategory(categoryId);
    
    // Perform search with selected category
    // If 'all' is selected, clear the category filter
    const categoryParam = categoryId === 'all' ? '' : categoryId;
    performSearch({ category: categoryParam, page: 1 });
  };return (
    <div className="category-bar">
      <div className="category-bar-container">
        {/* Left scroll arrow */}
        {showLeftArrow && (
          <div
            className="category-scroll-arrow category-scroll-arrow-left"
            onClick={() => scroll('left')}
            aria-label="Scroll left"
          >
            <ChevronLeft size={24} color="#EAE2B7" strokeWidth={2} />
          </div>
        )}

        {/* Categories container */}
        <div
          ref={scrollContainerRef}
          className="category-bar-scroll"
          onScroll={checkScrollButtons}
        >
          <div className="category-bar-content">
            {categories.map((category) => (
              <button
                key={category.id}
                className={`category-item ${
                  activeCategory === category.id ? 'active' : ''
                }`}
                onClick={() => handleCategoryClick(category.id)}
                title={category.name}
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-name">{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right scroll arrow */}
        {showRightArrow && (
          <div
            className="category-scroll-arrow category-scroll-arrow-right"
            onClick={() => scroll('right')}
            aria-label="Scroll right"
          >
            <ChevronRight size={24} color="#EAE2B7" strokeWidth={2} />
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryBar;

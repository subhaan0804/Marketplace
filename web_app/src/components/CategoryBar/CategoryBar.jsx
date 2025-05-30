import React, { useState, useRef, useEffect } from 'react';
import './CategoryBar.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CategoryBar = () => {
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const scrollContainerRef = useRef(null);
  // Sample categories - replace with your actual categories
  const categories = [
    { id: 'all', name: 'All Categories', icon: '🛒' },
    { id: 'electronics', name: 'Electronics', icon: '📱' },
    { id: 'fashion', name: 'Fashion', icon: '👕' },
    { id: 'home', name: 'Home & Garden', icon: '🏠' },
    { id: 'sports', name: 'Sports', icon: '⚽' },
    { id: 'books', name: 'Books', icon: '📚' },
    { id: 'automotive', name: 'Automotive', icon: '🚗' },
    { id: 'health', name: 'Health & Beauty', icon: '💄' },
    { id: 'toys', name: 'Toys & Games', icon: '🎮' },
    { id: 'music', name: 'Music', icon: '🎵' },
    { id: 'art', name: 'Art & Crafts', icon: '🎨' },
    { id: 'jewelry', name: 'Jewelry', icon: '💎' },
    { id: 'pets', name: 'Pet Supplies', icon: '🐕' },
    { id: 'food', name: 'Food & Beverage', icon: '🍕' },
    { id: 'travel', name: 'Travel', icon: '✈️' },
    { id: 'office', name: 'Office Supplies', icon: '📋' },
    { id: 'baby', name: 'Baby & Kids', icon: '👶' },
    { id: 'outdoor', name: 'Outdoor & Garden', icon: '🌳' },
    { id: 'tools', name: 'Tools & Hardware', icon: '🔧' },
    { id: 'shoes', name: 'Shoes & Footwear', icon: '👟' },
  ];  const checkScrollButtons = () => {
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
  };

  const handleCategoryClick = (categoryId) => {
    setActiveCategory(categoryId);
    // Add your category filter logic here
    console.log('Selected category:', categoryId);
  };  return (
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

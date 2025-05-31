import React from 'react';
import { formatPrice } from '../../utils/searchUtils';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  // Guard against invalid product data
  if (!product) {
    return null;
  }

  return (
    <div className="product-card">      {product.images && product.images.length > 0 && (
        <div className="product-image">
          <img 
            src={product.images[0]} 
            alt={product.name || 'Product image'}
            onError={(e) => {
              e.target.style.display = 'none';
              // Optional: Add a placeholder div
              const parent = e.target.parentElement;
              if (parent && !parent.querySelector('.image-placeholder')) {
                const placeholder = document.createElement('div');
                placeholder.className = 'image-placeholder';
                placeholder.textContent = 'Image not available';
                parent.appendChild(placeholder);
              }
            }}
          />
        </div>
      )}
        <div className="product-info">
        <h3 className="product-name">{product.name || 'Unnamed Product'}</h3>
        <p className="product-price">
          {product.price !== undefined && product.price !== null 
            ? formatPrice(product.price) 
            : 'Price not available'
          }
        </p>
        <div className="product-meta">
          {product.category && (
            <span className="product-category">{product.category}</span>
          )}          {product.rating && product.rating > 0 && (
            <span className={`product-rating ${
              product.rating <= 2 ? 'poor' : 
              product.rating < 4 ? 'average' : 
              'excellent'
            }`}>
              {[...Array(5)].map((_, index) => (
                <span 
                  key={index} 
                  className={`star ${index < Math.floor(product.rating) ? 'filled' : ''}`}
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
  );
};

export default ProductCard;
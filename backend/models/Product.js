const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true // Index for faster searches
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    index: true // Index for price range queries
  },
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Food', 'Other'],
    index: true // Index for category filtering
  },
  images: [{
    type: String,
    required: true
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
    index: -1 // Descending index for sorting by rating
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  brand: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Compound indexes for better performance
productSchema.index({ name: 1, category: 1 });
productSchema.index({ price: 1, rating: -1 });
productSchema.index({ category: 1, price: 1 });

// Text index for full-text search (optional - can be used as alternative)
productSchema.index({ 
  name: 'text', 
  description: 'text',
  brand: 'text'
}, {
  weights: {
    name: 10,
    brand: 5,
    description: 1
  }
});

module.exports = mongoose.model('Product', productSchema);
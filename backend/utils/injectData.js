const mongoose = require('mongoose');

// Define your product schema (copy-paste from your existing code or import)
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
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
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Food', 'Other', 'Furniture'], // Added Furniture
    index: true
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
    index: -1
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
  timestamps: true
});

productSchema.index({ name: 1, category: 1 });
productSchema.index({ price: 1, rating: -1 });
productSchema.index({ category: 1, price: 1 });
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

const Product = mongoose.model('Product', productSchema);

const documentsToInsert = [
  {
    "name": "iPhone 15 Pro Max (256GB)",
    "description": "Apple's top-tier flagship with A17 Pro chip, Dynamic Island, Pro camera system, and a large Super Retina XDR display. Praised for its exceptional camera and battery life, but its high price can be a deterrent for some.",
    "price": 134900.00,
    "category": "Electronics",
    "images": ["iphone15promax-1.jpg", "iphone15promax-2.jpg"],
    "rating": 4.8,
    "stock": 10,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "flagship", "5G", "premium"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000050"
  },
  {
    "name": "iPhone 15 Pro (128GB)",
    "description": "Premium iPhone with A17 Pro chip, Pro camera system, Dynamic Island, and a vibrant Super Retina XDR display in a more compact size. Users love the performance and camera, though some find the battery life slightly less than the Pro Max.",
    "price": 109900.00,
    "category": "Electronics",
    "images": ["iphone15pro-1.jpg", "iphone15pro-2.jpg"],
    "rating": 4.6,
    "stock": 15,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "flagship", "5G"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000051"
  },
  {
    "name": "iPhone 15 (128GB)",
    "description": "Features the A16 Bionic chip, Dynamic Island, and a new 48MP Main camera. Offers significant upgrades over previous non-Pro models, providing a great balance of features and price. Some users wish for a higher refresh rate display.",
    "price": 69900.00,
    "category": "Electronics",
    "images": ["iphone15-1.jpg", "iphone15-2.jpg"],
    "rating": 4.4,
    "stock": 30,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "value for money"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000052"
  },
  {
    "name": "iPhone 15 Plus (128GB)",
    "description": "Larger version of the iPhone 15 with A16 Bionic chip, Dynamic Island, and a 48MP Main camera, offering extended battery life. Appreciated for its big screen and battery, but some find it less 'Pro' despite the size.",
    "price": 79900.00,
    "category": "Electronics",
    "images": ["iphone15plus-1.jpg", "iphone15plus-2.jpg"],
    "rating": 4.3,
    "stock": 20,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "large display"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000050"
  },
  {
    "name": "iPhone 14 Pro Max (128GB)",
    "description": "Previous generation flagship with A16 Bionic chip, Dynamic Island, and an impressive camera system. Still a very capable phone with excellent features, though newer models have marginal improvements. Some users find it bulky.",
    "price": 134900.00,
    "category": "Electronics",
    "images": ["iphone14promax-1.jpg", "iphone14promax-2.jpg"],
    "rating": 4.7,
    "stock": 8,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "flagship", "5G"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000051"
  },
  {
    "name": "iPhone 14 Pro (128GB)",
    "description": "Compact pro model with A16 Bionic chip, Dynamic Island, and advanced camera. Offers most of the Pro Max features in a handier size. Great performance, but the battery life is not as extensive as the larger model.",
    "price": 119900.00,
    "category": "Electronics",
    "images": ["iphone14pro-1.jpg", "iphone14pro-2.jpg"],
    "rating": 4.5,
    "stock": 12,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "flagship", "5G"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000052"
  },
  {
    "name": "iPhone 14 (128GB)",
    "description": "Solid choice for a general-purpose iPhone, with A15 Bionic chip and improved camera over iPhone 13. Good all-rounder, but lacks Dynamic Island and the more advanced camera features of Pro models.",
    "price": 59900.00,
    "category": "Electronics",
    "images": ["iphone14-1.jpg", "iphone14-2.jpg"],
    "rating": 4.2,
    "stock": 35,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000050"
  },
  {
    "name": "iPhone 14 Plus (128GB)",
    "description": "Larger version of the iPhone 14, providing a bigger display and better battery life. Popular for its large screen for media consumption, but still has the older notch design.",
    "price": 69900.00,
    "category": "Electronics",
    "images": ["iphone14plus-1.jpg", "iphone14plus-2.jpg"],
    "rating": 4.1,
    "stock": 25,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "large battery"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000051"
  },
  {
    "name": "iPhone 13 (128GB)",
    "description": "Still a very capable iPhone with the A15 Bionic chip and a dual-camera system. Offers great performance and camera for its price. Some users might find the screen refresh rate a bit low compared to newer models.",
    "price": 49900.00,
    "category": "Electronics",
    "images": ["iphone13-1.jpg", "iphone13-2.jpg"],
    "rating": 4.0,
    "stock": 40,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "older generation"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000052"
  },
  {
    "name": "iPhone SE (3rd Gen, 64GB)",
    "description": "Apple's most affordable iPhone, featuring the A15 Bionic chip, 5G connectivity, and a classic home button design. Great for those who prefer a compact phone and Touch ID, but the small screen and dated design are drawbacks for many.",
    "price": 43900.00,
    "category": "Electronics",
    "images": ["iphonese-3rdgen-1.jpg", "iphonese-3rdgen-2.jpg"],
    "rating": 3.5,
    "stock": 50,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "affordable", "compact", "5G"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000050"
  }
];

async function insertDocuments() {
  const mongoUri = 'mongodb+srv://<user>:<password>@cluster0.xuzue.mongodb.net/findit'; // *** IMPORTANT: REPLACE WITH YOUR ACTUAL MONGODB URI ***

  try {
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected successfully');

    // Convert sellerId strings to Mongoose ObjectIds
    const documentsWithObjectIds = documentsToInsert.map(doc => ({
      ...doc,
      sellerId: new mongoose.Types.ObjectId(doc.sellerId)
    }));

    const result = await Product.insertMany(documentsWithObjectIds);
    console.log(`${result.length} documents inserted successfully.`);
  } catch (error) {
    console.error('Error inserting documents:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  }
}

insertDocuments();
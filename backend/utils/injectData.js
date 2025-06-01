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
    "name": "iPhone 14 (256GB)",
    "description": "A popular choice featuring the A15 Bionic chip, a dual-camera system with Photonic Engine, and Crash Detection. Offers good performance and camera capabilities for daily use. While a solid device, it lacks the Dynamic Island and ProMotion display of the higher-end models.",
    "price": 69900.00,
    "category": "Electronics",
    "images": ["iphone14-256gb-1.jpg", "iphone14-256gb-2.jpg"],
    "rating": 4.3,
    "stock": 20,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "storage", "mid-range"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000053"
  },
  {
    "name": "iPhone 13 (256GB)",
    "description": "Equipped with the powerful A15 Bionic chip, a cinematic mode for videos, and a durable Ceramic Shield front cover. Still offers excellent speed and camera performance for its generation. Some users might find the notch design a bit dated compared to newer models.",
    "price": 59900.00,
    "category": "Electronics",
    "images": ["iphone13-256gb-1.jpg", "iphone13-256gb-2.jpg"],
    "rating": 4.1,
    "stock": 15,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "storage", "older model"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000054"
  },
  {
    "name": "iPhone 12 (256GB)",
    "description": "Features the A14 Bionic chip and 5G capability, offering a significant upgrade in speed and network connectivity over older iPhones. It's a cost-effective option for getting 5G, but the battery life is not as strong as newer models and camera features are less advanced.",
    "price": 49900.00,
    "category": "Electronics",
    "images": ["iphone12-256gb-1.jpg", "iphone12-256gb-2.jpg"],
    "rating": 3.8,
    "stock": 10,
    "brand": "Apple",
    "tags": ["smartphone", "iPhone", "5G", "storage", "budget-friendly"],
    "isActive": true,
    "sellerId": "60c72b2f9c1d440000000055"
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
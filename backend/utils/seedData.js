const Product = require('../models/Product');
const mongoose = require('mongoose');

const sampleProducts = [
  {
    name: "MacBook Pro 14-inch",
    description: "Powerful laptop with M2 chip for professional work and creative tasks",
    price: 1999,
    category: "Electronics",
    images: ["macbook1.jpg", "macbook2.jpg"],
    rating: 4.8,
    stock: 10,
    brand: "Apple",
    tags: ["laptop", "computer", "apple", "m2", "professional"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId() // Generates a valid ObjectId
  },
  {
    name: "Nike Air Max 270",
    description: "Comfortable running shoes with air cushioning technology",
    price: 150,
    category: "Sports",
    images: ["nike1.jpg", "nike2.jpg"],
    rating: 4.5,
    stock: 25,
    brand: "Nike",
    tags: ["shoes", "running", "nike", "air-max", "sports"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Samsung Galaxy S23",
    description: "Latest flagship smartphone with advanced camera system",
    price: 899,
    category: "Electronics",
    images: ["samsung1.jpg"],
    rating: 4.6,
    stock: 15,
    brand: "Samsung",
    tags: ["smartphone", "android", "galaxy", "camera"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Adidas Ultraboost 22",
    description: "Premium running shoes with boost technology",
    price: 180,
    category: "Sports",
    images: ["adidas1.jpg"],
    rating: 4.7,
    stock: 30,
    brand: "Adidas",
    tags: ["shoes", "running", "adidas", "boost", "premium"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "The Great Gatsby",
    description: "Classic American novel by F. Scott Fitzgerald",
    price: 12.99,
    category: "Books",
    images: ["gatsby1.jpg"],
    rating: 4.3,
    stock: 50,
    brand: "Penguin Classics",
    tags: ["book", "novel", "classic", "literature"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Instant Pot Duo 7-in-1",
    description: "Multi-functional pressure cooker for quick and easy meals",
    price: 79.99,
    category: "Home",
    images: ["instantpot1.jpg"],
    rating: 4.4,
    stock: 20,
    brand: "Instant Pot",
    tags: ["kitchen", "cooking", "pressure-cooker", "appliance"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Yoga Mat Premium",
    description: "Non-slip yoga mat for comfortable workout sessions",
    price: 29.99,
    category: "Sports",
    images: ["yogamat1.jpg"],
    rating: 4.2,
    stock: 40,
    brand: "FitLife",
    tags: ["yoga", "exercise", "mat", "fitness"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Wireless Bluetooth Headphones",
    description: "High-quality sound with noise cancellation",
    price: 199.99,
    category: "Electronics",
    images: ["headphones1.jpg"],
    rating: 4.5,
    stock: 18,
    brand: "SoundMax",
    tags: ["headphones", "bluetooth", "wireless", "noise-cancellation"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Organic Face Moisturizer",
    description: "Natural moisturizer for all skin types",
    price: 24.99,
    category: "Beauty",
    images: ["moisturizer1.jpg"],
    rating: 4.6,
    stock: 35,
    brand: "NatureCare",
    tags: ["skincare", "moisturizer", "organic", "beauty"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  },
  {
    name: "Protein Powder Vanilla",
    description: "High-quality whey protein for muscle building",
    price: 45.99,
    category: "Food",
    images: ["protein1.jpg"],
    rating: 4.4,
    stock: 22,
    brand: "FitNutrition",
    tags: ["protein", "supplement", "fitness", "vanilla"],
    isActive: true,
    sellerId: new mongoose.Types.ObjectId()
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Check if products already exist
    const existingCount = await Product.countDocuments();
    
    if (existingCount > 0) {
      console.log(`📊 Database already has ${existingCount} products. Skipping seeding.`);
      console.log('💡 To re-seed, delete existing products first or use force option.');
      return;
    }

    // Insert sample data
    const insertedProducts = await Product.insertMany(sampleProducts);
    
    console.log(`✅ Successfully seeded ${insertedProducts.length} products!`);
    console.log('📋 Sample products added:');
    
    insertedProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price} (${product.category})`);
    });

    console.log('\n🎉 Database seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// Function to force re-seed (deletes existing data first)
const forceSeedDatabase = async () => {
  try {
    console.log('🔥 Force seeding: Clearing existing products...');
    
    await Product.deleteMany({});
    console.log('🗑️ Existing products cleared');
    
    await seedDatabase();
    
  } catch (error) {
    console.error('❌ Error force seeding database:', error);
  }
};

module.exports = {
  seedDatabase,
  forceSeedDatabase,
  sampleProducts
};
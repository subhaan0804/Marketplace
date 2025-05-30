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
      "name": "Boca do Lobo Eden Side Table",
      "description": "A luxury furniture piece inspired by the mystic behind the name. This organic shape is a tribute to nature, bringing a sense of warmth and sophistication.",
      "price": 8500.00,
      "category": "Furniture",
      "images": ["boca-lobo-eden1.jpg", "boca-lobo-eden2.jpg"],
      "rating": 4.7,
      "stock": 3,
      "brand": "Boca do Lobo",
      "tags": ["luxury", "side table", "modern", "design", "gold finish"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000030"
    },
    {
      "name": "Fendi Casa Soho Sofa",
      "description": "An elegant and modern three-seater sofa from Fendi Casa, upholstered in premium Italian leather with subtle brand detailing. A statement of luxury.",
      "price": 28000.00,
      "category": "Furniture",
      "images": ["fendi-soho-sofa1.jpg", "fendi-soho-sofa2.jpg"],
      "rating": 4.8,
      "stock": 2,
      "brand": "Fendi Casa",
      "tags": ["sofa", "leather", "luxury", "living room", "italian design"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000031"
    },
    {
      "name": "Roche Bobois Bubble Sofa",
      "description": "Designed by Sacha Lakic, the iconic Bubble sofa with its unique shape and luxurious stretch fabric offers unparalleled comfort and contemporary style.",
      "price": 15000.00,
      "category": "Furniture",
      "images": ["roche-bobois-bubble1.jpg", "roche-bobois-bubble2.jpg"],
      "rating": 4.6,
      "stock": 4,
      "brand": "Roche Bobois",
      "tags": ["sofa", "designer", "contemporary", "comfort", "unique"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000032"
    },
    {
      "name": "Bentley Home Richmond Coffee Table",
      "description": "A sophisticated coffee table crafted from fine veneers and high-gloss finishes, embodying the Bentley brand's commitment to luxury and craftsmanship.",
      "price": 9500.00,
      "category": "Furniture",
      "images": ["bentley-coffee-table1.jpg"],
      "rating": 4.7,
      "stock": 5,
      "brand": "Bentley Home",
      "tags": ["coffee table", "luxury", "wood", "high-gloss", "living room"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000030"
    },
    {
      "name": "Knoll Womb Chair and Ottoman",
      "description": "Designed by Eero Saarinen, this classic chair is renowned for its iconic form and unparalleled comfort, providing a feeling of complete relaxation.",
      "price": 6800.00,
      "category": "Furniture",
      "images": ["knoll-womb-chair1.jpg", "knoll-womb-chair2.jpg"],
      "rating": 4.5,
      "stock": 7,
      "brand": "Knoll",
      "tags": ["chair", "lounge", "mid-century", "iconic", "comfort"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000031"
    },
    {
      "name": "Restoration Hardware Cloud Modular Sofa",
      "description": "The ultimate in comfort, the Cloud sofa offers an expansive modular design with deep seats and plush feather-blend cushions, perfect for lounging.",
      "price": 12000.00,
      "category": "Furniture",
      "images": ["rh-cloud-sofa1.jpg", "rh-cloud-sofa2.jpg"],
      "rating": 4.4,
      "stock": 6,
      "brand": "Restoration Hardware",
      "tags": ["sofa", "modular", "comfort", "sectional", "living room"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000032"
    },
    {
      "name": "Poltrona Frau Chester One Sofa",
      "description": "A timeless masterpiece, the Chester One sofa features the signature capitonné tufting and exquisite leather upholstery, handcrafted in Italy.",
      "price": 22000.00,
      "category": "Furniture",
      "images": ["poltrona-frau-chester1.jpg"],
      "rating": 4.8,
      "stock": 3,
      "brand": "Poltrona Frau",
      "tags": ["sofa", "leather", "classic", "italian", "handcrafted"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000030"
    },
    {
      "name": "Ralph Lauren Home Duke Bar Cabinet",
      "description": "An elegant and functional bar cabinet inspired by classic British tailoring, crafted from mahogany with brass accents and ample storage for spirits.",
      "price": 7500.00,
      "category": "Furniture",
      "images": ["ralph-lauren-bar1.jpg"],
      "rating": 4.6,
      "stock": 4,
      "brand": "Ralph Lauren Home",
      "tags": ["bar cabinet", "luxury", "wood", "storage", "entertaining"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000031"
    },
    {
      "name": "Vitra Grand Repos Armchair with Ottoman",
      "description": "A sophisticated swivel armchair by Antonio Citterio, offering exceptional comfort and elegant design, perfect for relaxation or a home office.",
      "price": 5500.00,
      "category": "Furniture",
      "images": ["vitra-grand-repos1.jpg"],
      "rating": 4.5,
      "stock": 6,
      "brand": "Vitra",
      "tags": ["armchair", "ottoman", "modern", "design", "comfort"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000032"
    },
    {
      "name": "Kartell Componibili Storage Unit (Set of 3)",
      "description": "A versatile and iconic modular storage system, designed by Anna Castelli Ferrieri, perfect for any contemporary space.",
      "price": 2500.00,
      "category": "Furniture",
      "images": ["kartell-componibili1.jpg"],
      "rating": 3.5,
      "stock": 15,
      "brand": "Kartell",
      "tags": ["storage", "modular", "design classic", "contemporary", "plastic"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000030"
    },
    {
      "name": "Cassina LC3 Armchair",
      "description": "A masterpiece of modern design by Le Corbusier, Pierre Jeanneret, and Charlotte Perriand, featuring a steel frame and loose cushions.",
      "price": 8000.00,
      "category": "Furniture",
      "images": ["cassina-lc3-armchair1.jpg"],
      "rating": 4.2,
      "stock": 8,
      "brand": "Cassina",
      "tags": ["armchair", "modernist", "design icon", "leather", "steel"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000031"
    },
    {
      "name": "B&B Italia Charles Sofa",
      "description": "A highly acclaimed sofa by Antonio Citterio, characterized by its linear design and light appearance, suitable for various living environments.",
      "price": 18000.00,
      "category": "Furniture",
      "images": ["bb-italia-charles-sofa1.jpg"],
      "rating": 4.7,
      "stock": 4,
      "brand": "B&B Italia",
      "tags": ["sofa", "modern", "italian design", "minimalist", "living room"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000032"
    },
    {
      "name": "Minotti Hamilton Sectional Sofa",
      "description": "A versatile and elegant modular seating system by Rodolfo Dordoni, offering endless configurations for a sophisticated living space.",
      "price": 35000.00,
      "category": "Furniture",
      "images": ["minotti-hamilton-sofa1.jpg", "minotti-hamilton-sofa2.jpg"],
      "rating": 4.8,
      "stock": 2,
      "brand": "Minotti",
      "tags": ["sectional sofa", "luxury", "modular", "italian", "high-end"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000030"
    },
    {
      "name": "Tom Dixon Melt Pendant Light (Large)",
      "description": "A beautifully distorted sphere light that creates a mesmerizing melting hot blown glass effect when lit.",
      "price": 3200.00,
      "category": "Furniture",
      "images": ["tom-dixon-melt-light1.jpg"],
      "rating": 4.1,
      "stock": 9,
      "brand": "Tom Dixon",
      "tags": ["lighting", "designer", "modern", "pendent", "decorative"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000031"
    },
    {
      "name": "Molteni&C Dada VVD Kitchen System",
      "description": "A sophisticated and highly customizable kitchen system, combining minimalist design with advanced functionality and premium materials.",
      "price": 45000.00,
      "category": "Furniture",
      "images": ["molteni-dada-kitchen1.jpg"],
      "rating": 4.5,
      "stock": 1,
      "brand": "Molteni&C Dada",
      "tags": ["kitchen system", "luxury", "customizable", "italian design", "high-end"],
      "isActive": true,
      "sellerId": "60c72b2f9c1d440000000032"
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
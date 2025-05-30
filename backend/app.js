const express = require('express');
const cors = require('cors');
const app = express();  
require('dotenv').config();
const mongoose = require('mongoose');
const authRoutes = require("./routes/authRoutes");
const searchRoutes = require('./routes/searchRoutes');
const { seedDatabase, forceSeedDatabase } = require("./utils/seedData");

// MongoDB connection
const connectStart = Date.now();
mongoose.connect(process.env.MONGODB_URI)
.then(async () => {
  const connectTime = Date.now() - connectStart;
  console.log(`Connected to MongoDB in ${connectTime} ms`);
  // await seedDatabase();
  // console.log("Seeding done.")
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use('/api/search', searchRoutes);

app.get("/home", (req, res) => {
    console.log("hello")
    res.status(200).send("hello");
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
});

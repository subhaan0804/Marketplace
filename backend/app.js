const express = require('express');
const cors = require('cors');
const app = express();  
const authRoutes = require("./routes/authRoutes");

// Enable CORS for frontend requests
app.use(cors({
  origin: 'http://localhost:5173', // Vite's default port
  credentials: true
}));

app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/home", (req, res) => {
    console.log("hello")
    res.status(200).send("hello");
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
});

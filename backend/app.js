const express = require('express');
const app = express();  
const authRoutes = require("./routes/authRoutes");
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

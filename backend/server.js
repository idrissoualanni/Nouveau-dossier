require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const authRoutes = require("./routes/route");

const app = express();

// Connexion à MongoDB
connectDB();

// Middleware
app.use(express.json());

// CORS correctement configuré
app.use(cors({
  origin: "http://localhost:5173", 
  credentials: true,
}));

// Routes
app.use("/api/auth", authRoutes);

// Démarrage serveur
const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Backend démarré sur http://localhost:${port}`);
});

require ("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors")
const authRoutes = require("./routes/route");
const app = express();
connectDB();

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5176/', 
  credentials: true,
}));

app.use("/api/auth", authRoutes);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
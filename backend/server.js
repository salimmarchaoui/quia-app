const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const carRoutes = require("./routes/carRoutes");

dotenv.config();
connectDB();

const app = express();

// ✅ middleware (خاصهم يكونو الأول)
app.use(cors());
app.use(express.json());

// ✅ routes
app.use("/uploads", express.static("uploads"));
app.use("/api/cars", carRoutes);
app.use("/api/auth", require("./routes/authRoutes"));

app.get("/", (req, res) => {
  res.send("API is running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);
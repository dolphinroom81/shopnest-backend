const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const walletRoutes = require("./routes/walletRoutes");
const adminRoutes = require("./routes/adminRoutes");

dotenv.config();

const app = express();


// Middleware
app.use(express.json());

// app.use(
//     cors({
//         origin: [
//             "http://localhost:5173",
//             "https://your-frontend.vercel.app"
//         ],
//         credentials: true
//     })
// );
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "https://shopnest-frontend-cyan.vercel.app/"
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
};

app.use(cors(corsOptions));


// MongoDB Connection
connectDB();


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/admin", adminRoutes);


// Test API
app.get("/", (req, res) => {
    res.json({
        message: "ShopNest API Running Successfully"
    });
});


// IMPORTANT FOR VERCEL
module.exports = app;
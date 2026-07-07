/**
 * server.js
 * ----------
 * This file is the ENTRY POINT of the backend application.
 *
 * Responsibilities:
 * - Create the Express server
 * - Load environment variables
 * - Configure global middleware
 * - Register all API routes
 * - Connect to MongoDB
 * - Start the HTTP server
 *
 * Without this file, the backend cannot run.
 */

// Import the Express framework to create a backend web server
const express = require("express");

// Import Mongoose to connect and interact with MongoDB
const mongoose = require("mongoose");

// Import dotenv to load environment variables from the .env file
const dotenv = require("dotenv");

// Import CORS to allow frontend applications (React) to access backend APIs
const cors = require("cors");

// Load all environment variables defined in the .env file into process.env
dotenv.config();

// Validate required environment variables before starting the server
const requiredEnv = ["MONGO_URL", "JWT_SECRET"];
requiredEnv.forEach((name) => {
  if (!process.env[name]) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
});

// Create an Express application instance
// This app object handles all HTTP requests and responses
const app = express();
app.get("/",(req,res)=>{
  res.send("API is running successfully");
});
// --------------------------------------------------
// GLOBAL MIDDLEWARE
// --------------------------------------------------

// Enable CORS so frontend applications can communicate with backend
// In production, restrict "origin" to specific domains
app.use(
  cors({
    origin: true, // Allow all origins (safe if no cookies used)
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);


// Enable JSON body parsing
// Required to read data sent in POST / PUT requests
app.use(express.json());

// Log every incoming request and Mongo connection state
app.use((req, res, next) => {
  console.log(`REQUEST: ${req.method} ${req.url} [mongoose:${mongoose.connection.readyState}]`);
  next();
});

// --------------------------------------------------
// ROUTE REGISTRATION
// --------------------------------------------------

// Import authentication-related routes
// Handles user registration and login
const authRoutes = require("./routes/authRoutes");

// Import book-related routes
// Handles CRUD operations on books
const bookRoutes = require("./routes/bookRoutes");

// Register authentication routes
// Base path: /api/auth
// Examples:
// POST /api/auth/register
// POST /api/auth/login
// GET  /api/auth/me
app.use("/api/auth", authRoutes);

// Register book routes
// Base path: /api/books
// Examples:
// GET    /api/books
// POST   /api/books
// PUT    /api/books/:id
// DELETE /api/books/:id
app.use("/api/books", bookRoutes);

// --------------------------------------------------
// DATABASE CONNECTION
// --------------------------------------------------

// Read port number from environment variables
// Fallback to 8800 if PORT is not defined
const PORT = process.env.PORT || 8800;

// Connect to MongoDB using the connection string from .env
mongoose.connection.on("connected", () => {
  console.log("Mongoose connected to MongoDB");
});

mongoose.connection.on("disconnected", () => {
  console.warn("Mongoose disconnected from MongoDB");
});

mongoose.connection.on("error", (err) => {
  console.error("Mongoose connection error:", err);
});

mongoose
  .connect(process.env.MONGO_URL, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    family: 4
  })
  .then(() => {
    console.log("Connected to MongoDB");

    // Start the Express server only after the database is ready
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

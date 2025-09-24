// backend/src/main.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

// Debug: Log environment variables
console.log('Environment variables loaded:');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');
console.log('PORT:', process.env.PORT);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001', 'http://localhost:8080', 'http://127.0.0.1:8080'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Import routes
const complaintsRouter = require('./routes/complaints');
const analyzeRouter = require('./routes/analyze');

// Simple upload endpoint for Flutter ApiService.uploadImage
const multer = require('multer');
const upload = multer({ dest: path.join(__dirname, '..', 'uploads', 'misc') });

// Test route only
app.get('/', (req, res) => {
  res.json({ message: 'Basic server working!' });
});

// Use routes
app.use('/api/complaints', complaintsRouter);
app.use('/api/analyze', analyzeRouter);

// Image upload endpoint for Flutter client expecting { imageUrl }
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image provided' });
  }
  const imageUrl = `/uploads/misc/${req.file.filename}`;
  res.json({ success: true, imageUrl });
});

// MongoDB Connection
const connectDB = async () => {
  try {
    // Check if MONGODB_URI is provided
    if (!process.env.MONGODB_URI) {
      console.warn('⚠️  MONGODB_URI environment variable is not set. Running without database.');
      return false;
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Atlas Connected Successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('🔄 Continuing without database connection...');
    return false;
  }
};

// Start server
const startServer = async () => {
  const dbConnected = await connectDB();
  if (!dbConnected) {
    console.log('⚠️  Server starting without database connection');
  }
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log('✅ Basic API endpoints are available');
    if (!dbConnected) {
      console.log('⚠️  Database-dependent endpoints will return errors');
    }
  });
};

startServer();

module.exports = app;
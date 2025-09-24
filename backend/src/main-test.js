// backend/src/main-test.js
const express = require('express');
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
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Import routes
const complaintsRouter = require('./routes/complaints-test');
const analyzeRouter = require('./routes/analyze');

// Test route only
app.get('/', (req, res) => {
  res.json({ message: 'Basic server working!' });
});

// Use routes
app.use('/api/complaints', complaintsRouter);
app.use('/api/analyze', analyzeRouter);

// Start server (without MongoDB for testing)
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('📝 Test endpoints:');
  console.log('  GET  http://localhost:3000/');
  console.log('  GET  http://localhost:3000/api/complaints');
  console.log('  POST http://localhost:3000/api/analyze (with text or audio)');
});

module.exports = app;

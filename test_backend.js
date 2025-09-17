const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:8080', 'http://127.0.0.1:8080'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Civic Platform Backend is running!',
    timestamp: new Date().toISOString(),
    status: 'OK'
  });
});

// Test complaints route
app.get('/api/complaints', (req, res) => {
  res.json({
    success: true,
    message: 'API is working',
    data: []
  });
});

// Test complaint submission
app.post('/api/complaints', (req, res) => {
  const { title, description, category, latitude, longitude } = req.body;
  
  res.json({
    success: true,
    message: 'Complaint submitted successfully',
    data: {
      complaint_id: 'CMP-' + Date.now(),
      title,
      description,
      category: category || 'Other',
      latitude: parseFloat(latitude) || 0,
      longitude: parseFloat(longitude) || 0,
      status: 'New',
      assigned_to: {
        department: 'General Administration',
        assignedAt: new Date()
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Test server running on http://localhost:${PORT}`);
  console.log(`📱 API available at http://localhost:${PORT}/api/complaints`);
});

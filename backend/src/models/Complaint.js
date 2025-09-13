// src/models/Complaint.js
const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  category: {
    type: String,
    required: true,
    enum: ['Electrical', 'Road', 'Drainage', 'Sanitation', 'Public Safety', 'Other'],
    default: 'Other'
  },
  location: {
    address: { type: String, required: true },
    coordinates: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true }
    },
    city: String,
    area: String
  },
  media: [{
    type: { type: String, enum: ['image', 'video', 'audio'] },
    filename: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['New', 'In Progress', 'Resolved', 'Rejected'],
    default: 'New'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  reportedBy: {
    name: String,
    phone: String,
    email: String
  },
  assignedTo: {
    department: String,
    officer: String,
    assignedAt: Date
  },
  timeline: [{
    status: String,
    message: String,
    updatedBy: String,
    updatedAt: { type: Date, default: Date.now }
  }],
  isPublic: { type: Boolean, default: true },
  upvotes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Update the updatedAt field on save
complaintSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for location-based queries
complaintSchema.index({ "location.coordinates": "2dsphere" });
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
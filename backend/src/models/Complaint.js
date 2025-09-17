// src/models/Complaint.js
const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  complaint_id: {
    type: String,
    unique: true,
    required: true,
    default: () => 'CMP-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  media_url: [{
    type: { type: String, enum: ['image', 'video', 'audio'] },
    filename: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Electrical', 'Road', 'Drainage', 'Sanitation', 'Public Safety', 'Municipality', 'Emergency', 'Other'],
    default: 'Other'
  },
  status: {
    type: String,
    enum: ['New', 'In Progress', 'Resolved', 'Rejected'],
    default: 'New'
  },
  assigned_to: {
    department: String,
    officer: String,
    assignedAt: { type: Date, default: Date.now }
  },
  reportedBy: {
    name: String,
    phone: String,
    email: String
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
complaintSchema.index({ latitude: 1, longitude: 1 });
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ complaint_id: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
const mongoose = require('mongoose');

const civicIssueSchema = new mongoose.Schema({
  originalText: {
    type: String,
    required: true
  },
  classification: {
    type: String,
    required: true,
    enum: ['electrical', 'municipality', 'emergency', 'other']
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  audioFile: {
    type: String, // filename if audio was provided
    required: false
  },
  confidence: {
    type: Number, // confidence score from classification
    required: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CivicIssue', civicIssueSchema);

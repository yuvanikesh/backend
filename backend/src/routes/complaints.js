// backend/src/routes/complaints.js
const express = require('express');
const Complaint = require('../models/Complaint');
const { upload, getFileType } = require('../middleware/upload');
const router = express.Router();

// CREATE - Submit new complaint
router.post('/', upload.array('media', 5), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      latitude,
      longitude,
      reporterName,
      reporterPhone,
      reporterEmail
    } = req.body;

    // Process uploaded files
    const mediaFiles = req.files ? req.files.map(file => ({
      type: getFileType(file.mimetype),
      filename: file.filename,
      url: `/uploads/complaints/${file.filename}`,
      uploadedAt: new Date()
    })) : [];

    // Auto-categorize using NLP if no category provided
    let finalCategory = category;
    if (!finalCategory) {
      finalCategory = await categorizeWithNLP(title + ' ' + description);
    }

    // Auto-assign department based on category
    const assignedDepartment = getDepartmentByCategory(finalCategory);

    // Create complaint object
    const complaint = new Complaint({
      title,
      description,
      category: finalCategory,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      media_url: mediaFiles,
      assigned_to: {
        department: assignedDepartment,
        assignedAt: new Date()
      },
      reportedBy: {
        name: reporterName,
        phone: reporterPhone,
        email: reporterEmail
      },
      timeline: [{
        status: 'New',
        message: 'Complaint submitted successfully',
        updatedBy: 'System',
        updatedAt: new Date()
      }]
    });

    const savedComplaint = await complaint.save();
    
    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: savedComplaint,
      complaintId: savedComplaint.complaint_id
    });

  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to submit complaint',
      error: error.message
    });
  }
});

// READ - Get all complaints with filters
router.get('/', async (req, res) => {
  try {
    const {
      category,
      status,
      city,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (status && status !== 'All') filter.status = status;

    // Calculate skip value for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const complaints = await Complaint.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    // Get total count for pagination
    const totalComplaints = await Complaint.countDocuments(filter);
    const totalPages = Math.ceil(totalComplaints / parseInt(limit));

    res.json({
      success: true,
      data: complaints,
      complaints: complaints, // Added for Flutter compatibility
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: totalComplaints,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch complaints',
      error: error.message
    });
  }
});

// READ - Get single complaint by ID
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    res.json({
      success: true,
      data: complaint,
      complaint: complaint // Added for Flutter compatibility
    });

  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch complaint',
      error: error.message
    });
  }
});

// UPDATE - Update complaint status
// Maintain existing PATCH route and add PUT for Flutter client compatibility
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, message, updatedBy } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    // Update status
    complaint.status = status;
    
    // Add to timeline
    complaint.timeline.push({
      status,
      message: message || `Status updated to ${status}`,
      updatedBy: updatedBy || 'Admin',
      updatedAt: new Date()
    });

    const updatedComplaint = await complaint.save();

    res.json({
      success: true,
      message: 'Complaint status updated successfully',
      data: updatedComplaint
    });

  } catch (error) {
    console.error('Error updating complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update complaint',
      error: error.message
    });
  }
});

// Flutter client uses PUT /complaints/:id with { status }
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.status = status || complaint.status;
    complaint.timeline.push({
      status: complaint.status,
      message: `Status updated to ${complaint.status}`,
      updatedBy: 'Admin',
      updatedAt: new Date()
    });

    const updatedComplaint = await complaint.save();
    res.json({ success: true, data: updatedComplaint });
  } catch (error) {
    console.error('Error updating complaint via PUT:', error);
    res.status(500).json({ success: false, message: 'Failed to update complaint', error: error.message });
  }
});

// DELETE - Delete complaint (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    await Complaint.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Complaint deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete complaint',
      error: error.message
    });
  }
});

// UTILITY - Enhanced NLP categorization using OpenAI
async function categorizeWithNLP(text) {
  try {
    // If OpenAI is available, use it for better categorization
    if (process.env.OPENAI_API_KEY) {
      const { OpenAI } = require('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{
          role: "user",
          content: `Given the following complaint text, categorize it into one of these categories: Electrical, Road, Drainage, Sanitation, Public Safety, Municipality, Emergency, or Other. Respond with only the category name.

Text: "${text}"`
        }],
        max_tokens: 10,
        temperature: 0.1
      });
      
      const category = response.choices[0].message.content.trim();
      const validCategories = ['Electrical', 'Road', 'Drainage', 'Sanitation', 'Public Safety', 'Municipality', 'Emergency', 'Other'];
      
      if (validCategories.includes(category)) {
        return category;
      }
    }
  } catch (error) {
    console.log('OpenAI categorization failed, falling back to keyword matching:', error.message);
  }
  
  // Fallback to keyword-based categorization
  return categorizeByKeywords(text);
}

// UTILITY - Basic keyword categorization (fallback)
function categorizeByKeywords(text) {
  const keywords = {
    'Electrical': ['light', 'lamp', 'power', 'electric', 'wire', 'pole', 'street light', 'flickering', 'outage'],
    'Road': ['pothole', 'road', 'street', 'traffic', 'signal', 'sign', 'asphalt', 'pavement', 'speed bump'],
    'Drainage': ['water', 'drain', 'flood', 'sewer', 'overflow', 'blocked', 'clogged', 'drainage'],
    'Sanitation': ['garbage', 'trash', 'waste', 'dump', 'clean', 'smell', 'litter', 'bin'],
    'Public Safety': ['safety', 'dangerous', 'hazard', 'unsafe', 'accident', 'emergency'],
    'Municipality': ['municipal', 'city', 'government', 'civic', 'public'],
    'Emergency': ['urgent', 'emergency', 'immediate', 'critical', 'danger']
  };

  const textLower = text.toLowerCase();
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => textLower.includes(word))) {
      return category;
    }
  }
  
  return 'Other';
}

// UTILITY - Get department assignment based on category
function getDepartmentByCategory(category) {
  const departmentMapping = {
    'Electrical': 'Electrical Department',
    'Road': 'Public Works Department',
    'Drainage': 'Water & Sewer Department',
    'Sanitation': 'Sanitation Department',
    'Public Safety': 'Public Safety Department',
    'Municipality': 'Municipal Administration',
    'Emergency': 'Emergency Services',
    'Other': 'General Administration'
  };
  
  return departmentMapping[category] || 'General Administration';
}

module.exports = router;
// Demo backend for testing integration without MongoDB
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 3001; // Use different port to avoid conflict

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// In-memory storage for demo
let complaints = [];
let complaintIdCounter = 1;

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Routes
app.get('/', (req, res) => {
    res.json({ 
        message: 'Demo Backend is running!',
        status: 'success',
        timestamp: new Date().toISOString()
    });
});

// Get all complaints
app.get('/api/complaints', (req, res) => {
    res.json({
        success: true,
        message: 'Complaints retrieved successfully',
        complaints: complaints,
        count: complaints.length
    });
});

// Submit new complaint
app.post('/api/complaints', upload.array('media', 5), (req, res) => {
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
            type: 'image',
            filename: file.filename,
            url: `/uploads/${file.filename}`,
            uploadedAt: new Date()
        })) : [];

        // Create complaint
        const complaint = {
            _id: `demo_${complaintIdCounter++}`,
            complaint_id: `CMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            title: title || 'Untitled Complaint',
            description: description || 'No description provided',
            category: category || 'Other',
            latitude: parseFloat(latitude) || 0,
            longitude: parseFloat(longitude) || 0,
            status: 'New',
            media_url: mediaFiles,
            reportedBy: {
                name: reporterName || 'Anonymous',
                phone: reporterPhone || '',
                email: reporterEmail || ''
            },
            assigned_to: {
                department: 'General',
                assignedAt: new Date()
            },
            timeline: [{
                status: 'New',
                message: 'Complaint submitted',
                updatedBy: 'System',
                updatedAt: new Date()
            }],
            isPublic: true,
            upvotes: 0,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        complaints.push(complaint);

        res.json({
            success: true,
            message: 'Complaint submitted successfully',
            complaint: complaint
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error submitting complaint',
            error: error.message
        });
    }
});

// Get complaint by ID
app.get('/api/complaints/:id', (req, res) => {
    const complaint = complaints.find(c => c._id === req.params.id || c.complaint_id === req.params.id);
    
    if (complaint) {
        res.json({
            success: true,
            message: 'Complaint retrieved successfully',
            complaint: complaint
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }
});

// Update complaint status
app.put('/api/complaints/:id', (req, res) => {
    const complaint = complaints.find(c => c._id === req.params.id || c.complaint_id === req.params.id);
    
    if (complaint) {
        const { status } = req.body;
        complaint.status = status || complaint.status;
        complaint.updatedAt = new Date();
        
        complaint.timeline.push({
            status: status || complaint.status,
            message: `Status updated to ${status || complaint.status}`,
            updatedBy: 'System',
            updatedAt: new Date()
        });

        res.json({
            success: true,
            message: 'Complaint updated successfully',
            complaint: complaint
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Complaint not found'
        });
    }
});

// Upload endpoint
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (req.file) {
        res.json({
            success: true,
            message: 'Image uploaded successfully',
            imageUrl: `/uploads/${req.file.filename}`
        });
    } else {
        res.status(400).json({
            success: false,
            message: 'No image file provided'
        });
    }
});

// Serve static files
app.use('/uploads', express.static('uploads'));

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Demo Backend running on http://localhost:${PORT}`);
    console.log('📊 Available endpoints:');
    console.log('   GET  / - Health check');
    console.log('   GET  /api/complaints - Get all complaints');
    console.log('   POST /api/complaints - Submit new complaint');
    console.log('   GET  /api/complaints/:id - Get complaint by ID');
    console.log('   PUT  /api/complaints/:id - Update complaint status');
    console.log('   POST /api/upload - Upload image');
    console.log('');
    console.log('🧪 Test the integration:');
    console.log('   curl http://localhost:3001/');
    console.log('   curl http://localhost:3001/api/complaints');
});


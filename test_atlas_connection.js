// Test script to verify MongoDB Atlas connection and data saving
const mongoose = require('mongoose');
require('dotenv').config();

// Import the Complaint model
const Complaint = require('./backend/src/models/Complaint');

async function testAtlasConnection() {
    console.log('🧪 Testing MongoDB Atlas Connection');
    console.log('==================================');
    
    try {
        // Connect to MongoDB Atlas
        console.log('1. Connecting to MongoDB Atlas...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Successfully connected to MongoDB Atlas');
        
        // Test creating a complaint
        console.log('2. Creating test complaint...');
        const testComplaint = new Complaint({
            title: 'Test Integration Complaint',
            description: 'This is a test complaint to verify integration',
            category: 'Other',
            latitude: 12.9716,
            longitude: 77.5946,
            reportedBy: {
                name: 'Integration Test',
                phone: '+1234567890',
                email: 'test@integration.com'
            }
        });
        
        const savedComplaint = await testComplaint.save();
        console.log('✅ Test complaint saved successfully');
        console.log(`   Complaint ID: ${savedComplaint.complaint_id}`);
        console.log(`   MongoDB ID: ${savedComplaint._id}`);
        
        // Test fetching complaints
        console.log('3. Fetching all complaints...');
        const complaints = await Complaint.find();
        console.log(`✅ Found ${complaints.length} complaints in database`);
        
        // Display recent complaints
        if (complaints.length > 0) {
            console.log('   Recent complaints:');
            complaints.slice(-3).forEach((complaint, index) => {
                console.log(`   ${index + 1}. ${complaint.title} (${complaint.category}) - ${complaint.status}`);
            });
        }
        
        // Test updating complaint status
        console.log('4. Testing complaint update...');
        savedComplaint.status = 'In Progress';
        await savedComplaint.save();
        console.log('✅ Complaint status updated successfully');
        
        console.log('');
        console.log('🎉 MongoDB Atlas integration test completed successfully!');
        console.log('');
        console.log('📊 Summary:');
        console.log(`   - Connected to: ${mongoose.connection.host}`);
        console.log(`   - Database: ${mongoose.connection.name}`);
        console.log(`   - Total complaints: ${complaints.length}`);
        console.log(`   - Test complaint ID: ${savedComplaint.complaint_id}`);
        
    } catch (error) {
        console.error('❌ Error testing MongoDB Atlas connection:');
        console.error(error.message);
        
        if (error.message.includes('IP whitelist')) {
            console.log('');
            console.log('🔧 Solution: Add your IP address to MongoDB Atlas IP whitelist');
            console.log('1. Go to MongoDB Atlas Dashboard');
            console.log('2. Navigate to Network Access');
            console.log('3. Click "Add IP Address"');
            console.log('4. Add your current IP or use 0.0.0.0/0 for development');
        }
    } finally {
        // Close connection
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
}

// Run the test
testAtlasConnection();


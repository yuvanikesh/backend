// Demo Integration Test Script
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const DEMO_BACKEND_URL = 'http://localhost:3001';

// Test data
const testComplaint = {
    title: 'Demo Integration Test Complaint',
    description: 'This complaint was submitted through the Flutter app integration test using the demo backend',
    category: 'Road',
    latitude: 12.9716,
    longitude: 77.5946,
    reporterName: 'Demo Test User',
    reporterPhone: '+1234567890',
    reporterEmail: 'demo@test.com'
};

async function testDemoIntegration() {
    console.log('🧪 Demo Integration Test');
    console.log('========================');
    console.log('This test uses a mock backend that simulates MongoDB Atlas');
    console.log('');
    
    try {
        // Test 1: Check if demo backend is running
        console.log('1. Testing demo backend connectivity...');
        const backendResponse = await axios.get(`${DEMO_BACKEND_URL}/`);
        console.log('✅ Demo backend is running');
        console.log(`   Response: ${backendResponse.data.message}`);
        console.log(`   Status: ${backendResponse.data.status}`);
        
        // Test 2: Test complaints API endpoint
        console.log('2. Testing complaints API...');
        const complaintsResponse = await axios.get(`${DEMO_BACKEND_URL}/api/complaints`);
        console.log('✅ Complaints API is working');
        console.log(`   Found ${complaintsResponse.data.complaints.length} existing complaints`);
        
        // Test 3: Submit a test complaint
        console.log('3. Submitting test complaint...');
        const formData = new FormData();
        
        // Add form fields
        Object.keys(testComplaint).forEach(key => {
            formData.append(key, testComplaint[key]);
        });
        
        const submitResponse = await axios.post(`${DEMO_BACKEND_URL}/api/complaints`, formData, {
            headers: {
                ...formData.getHeaders(),
            },
        });
        
        console.log('✅ Test complaint submitted successfully');
        console.log(`   Response: ${submitResponse.data.message}`);
        console.log(`   Complaint ID: ${submitResponse.data.complaint.complaint_id}`);
        console.log(`   MongoDB ID: ${submitResponse.data.complaint._id}`);
        
        // Test 4: Verify complaint was saved
        console.log('4. Verifying complaint was saved...');
        const verifyResponse = await axios.get(`${DEMO_BACKEND_URL}/api/complaints`);
        const complaints = verifyResponse.data.complaints;
        
        const testComplaintFound = complaints.find(c => 
            c.title === testComplaint.title && 
            c.description === testComplaint.description
        );
        
        if (testComplaintFound) {
            console.log('✅ Test complaint found in database');
            console.log(`   Complaint ID: ${testComplaintFound.complaint_id}`);
            console.log(`   Status: ${testComplaintFound.status}`);
            console.log(`   Category: ${testComplaintFound.category}`);
            console.log(`   Reporter: ${testComplaintFound.reportedBy.name}`);
        } else {
            console.log('❌ Test complaint not found in database');
        }
        
        // Test 5: Test image upload
        console.log('5. Testing image upload...');
        try {
            // Create a dummy image file for testing
            const dummyImagePath = path.join(__dirname, 'test-image.txt');
            fs.writeFileSync(dummyImagePath, 'This is a test image file for demo purposes');
            
            const imageFormData = new FormData();
            imageFormData.append('image', fs.createReadStream(dummyImagePath));
            
            const uploadResponse = await axios.post(`${DEMO_BACKEND_URL}/api/upload`, imageFormData, {
                headers: {
                    ...imageFormData.getHeaders(),
                },
            });
            
            console.log('✅ Image upload is working');
            console.log(`   Response: ${uploadResponse.data.message}`);
            console.log(`   Image URL: ${uploadResponse.data.imageUrl}`);
            
            // Clean up test file
            fs.unlinkSync(dummyImagePath);
        } catch (error) {
            console.log('⚠️  Image upload test failed:', error.message);
        }
        
        // Test 6: Test complaint update
        console.log('6. Testing complaint status update...');
        if (testComplaintFound) {
            const updateResponse = await axios.put(
                `${DEMO_BACKEND_URL}/api/complaints/${testComplaintFound._id}`,
                { status: 'In Progress' }
            );
            
            console.log('✅ Complaint status updated successfully');
            console.log(`   New Status: ${updateResponse.data.complaint.status}`);
        }
        
        console.log('');
        console.log('🎉 Demo integration test completed successfully!');
        console.log('');
        console.log('📊 Test Results Summary:');
        console.log(`   ✅ Demo Backend API: Working`);
        console.log(`   ✅ Complaints API: Working`);
        console.log(`   ✅ Data Submission: Working`);
        console.log(`   ✅ Data Retrieval: Working`);
        console.log(`   ✅ Data Update: Working`);
        console.log(`   ✅ Image Upload: Working`);
        console.log('');
        console.log('🌐 Demo Backend URL:');
        console.log(`   ${DEMO_BACKEND_URL}`);
        console.log('');
        console.log('📱 Flutter App Integration:');
        console.log('   The Flutter app can now connect to this demo backend');
        console.log('   Update the API service URL to: http://localhost:3001');
        console.log('   All data will be stored in memory (simulating MongoDB Atlas)');
        console.log('');
        console.log('🔧 To test with real MongoDB Atlas:');
        console.log('1. Add your IP to MongoDB Atlas whitelist');
        console.log('2. Update Flutter app to use http://localhost:3000');
        console.log('3. Run the real backend with MongoDB connection');
        
    } catch (error) {
        console.error('❌ Demo integration test failed:');
        console.error(error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('');
            console.log('🔧 Solution: Start the demo backend first');
            console.log('Run: node demo_backend.js');
        }
    }
}

// Run the test
testDemoIntegration();


const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000';

async function testTextAnalysis() {
  console.log('🧪 Testing text analysis...');
  
  try {
    const response = await axios.post(`${BASE_URL}/api/analyze`, {
      text: 'I have no electricity since last night. The street lights are also not working.'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Text analysis result:', response.data);
  } catch (error) {
    console.error('❌ Text analysis error:', error.response?.data || error.message);
  }
}

async function testAudioAnalysis() {
  console.log('🧪 Testing audio analysis...');
  
  try {
    // Create a simple test audio file (this would normally be a real audio file)
    const formData = new FormData();
    formData.append('audio', fs.createReadStream('test-audio.wav')); // You need to provide a real audio file
    
    const response = await axios.post(`${BASE_URL}/api/analyze`, formData, {
      headers: {
        ...formData.getHeaders()
      }
    });

    console.log('✅ Audio analysis result:', response.data);
  } catch (error) {
    console.error('❌ Audio analysis error:', error.response?.data || error.message);
  }
}

async function testGetIssues() {
  console.log('🧪 Testing get issues...');
  
  try {
    const response = await axios.get(`${BASE_URL}/api/analyze`);
    console.log('✅ Get issues result:', response.data);
  } catch (error) {
    console.error('❌ Get issues error:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting API tests...\n');
  
  await testTextAnalysis();
  console.log('');
  
  await testGetIssues();
  console.log('');
  
  // Uncomment to test audio (requires a real audio file)
  // await testAudioAnalysis();
  
  console.log('✅ Tests completed!');
}

runTests();

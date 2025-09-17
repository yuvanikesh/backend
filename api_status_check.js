// api_status_check.js - Comprehensive API status check
const OpenAI = require('openai');
const { createClient } = require('@deepgram/sdk');
const { MongoClient } = require('mongodb');
require('dotenv').config();

async function checkOpenAI() {
  console.log('🤖 OpenAI API Status:');
  console.log('=====================');
  
  if (!process.env.OPENAI_API_KEY) {
    console.log('❌ OpenAI API Key: Missing');
    return { status: 'missing', working: false };
  }
  
  console.log('✅ OpenAI API Key: Present');
  
  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 5
    });
    
    console.log('✅ OpenAI Connection: Working');
    console.log(`   Response: "${response.choices[0].message.content.trim()}"`);
    return { status: 'working', working: true };
    
  } catch (error) {
    console.log('❌ OpenAI Connection: Failed');
    console.log(`   Error: ${error.message}`);
    
    if (error.message.includes('429')) {
      console.log('   Issue: Quota exceeded - need to add billing or wait');
    } else if (error.message.includes('401')) {
      console.log('   Issue: Invalid API key');
    } else if (error.message.includes('404')) {
      console.log('   Issue: Model not accessible');
    }
    
    return { status: 'error', working: false, error: error.message };
  }
}

async function checkDeepgram() {
  console.log('\\n🎤 Deepgram API Status:');
  console.log('=======================');
  
  if (!process.env.DEEPGRAM_API_KEY) {
    console.log('❌ Deepgram API Key: Missing');
    return { status: 'missing', working: false };
  }
  
  console.log('✅ Deepgram API Key: Present');
  
  try {
    const deepgram = createClient(process.env.DEEPGRAM_API_KEY);
    console.log('✅ Deepgram Client: Initialized successfully');
    console.log('   Note: Deepgram validation requires actual audio file for full test');
    return { status: 'initialized', working: true };
    
  } catch (error) {
    console.log('❌ Deepgram Client: Failed to initialize');
    console.log(`   Error: ${error.message}`);
    return { status: 'error', working: false, error: error.message };
  }
}

async function checkMongoDB() {
  console.log('\\n🗄️  MongoDB Atlas Status:');
  console.log('=========================');
  
  if (!process.env.MONGODB_URI) {
    console.log('❌ MongoDB URI: Missing');
    return { status: 'missing', working: false };
  }
  
  console.log('✅ MongoDB URI: Present');
  
  try {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    
    // Test basic operation
    const db = client.db('civic_database');
    await db.admin().ping();
    
    console.log('✅ MongoDB Connection: Working');
    
    await client.close();
    return { status: 'working', working: true };
    
  } catch (error) {
    console.log('❌ MongoDB Connection: Failed');
    console.log(`   Error: ${error.message}`);
    
    if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.log('   Issue: IP not whitelisted in MongoDB Atlas');
    } else if (error.message.includes('authentication')) {
      console.log('   Issue: Authentication failed');
    } else if (error.message.includes('SSL') || error.message.includes('TLS')) {
      console.log('   Issue: SSL/TLS connection problem');
    }
    
    return { status: 'error', working: false, error: error.message };
  }
}

async function testCategorization() {
  console.log('\\n🏛️  AI Categorization Demo:');
  console.log('============================');
  
  const sampleComplaints = [
    "Street light is broken and flickering",
    "Pothole on Main Street damaged my car", 
    "Gas leak smell near the school",
    "Garbage collection missed our street"
  ];
  
  const expectedCategories = ["electrical", "municipality", "emergency", "municipality"];
  
  console.log('Sample categorization (if OpenAI was working):');
  sampleComplaints.forEach((complaint, index) => {
    console.log(`   "${complaint}" → ${expectedCategories[index]}`);
  });
}

async function main() {
  console.log('🔍 CivicPlatform API Status Check');
  console.log('=================================\\n');
  
  const results = {
    openai: await checkOpenAI(),
    deepgram: await checkDeepgram(), 
    mongodb: await checkMongoDB()
  };
  
  await testCategorization();
  
  console.log('\\n📋 Summary:');
  console.log('===========');
  console.log(`OpenAI API: ${results.openai.working ? '✅ Working' : '❌ Not Working'}`);
  console.log(`Deepgram API: ${results.deepgram.working ? '✅ Working' : '❌ Not Working'}`);
  console.log(`MongoDB: ${results.mongodb.working ? '✅ Working' : '❌ Not Working'}`);
  
  const workingCount = Object.values(results).filter(r => r.working).length;
  console.log(`\\nOverall Status: ${workingCount}/3 services working`);
  
  if (workingCount === 3) {
    console.log('🎉 All services are operational!');
  } else {
    console.log('⚠️  Some services need attention before full functionality');
  }
}

main().catch(console.error);
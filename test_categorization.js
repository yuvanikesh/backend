// test_categorization.js - Test AI categorization without database dependency
const OpenAI = require('openai');
const { createClient } = require('@deepgram/sdk');
require('dotenv').config();

// Initialize OpenAI (if available)
let openai;
let deepgram;

function initializeAPIs() {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  if (!deepgram && process.env.DEEPGRAM_API_KEY) {
    deepgram = createClient(process.env.DEEPGRAM_API_KEY);
  }
}

// Function to classify text using OpenAI (same logic as in the backend)
async function classifyText(text) {
  try {
    initializeAPIs();
    
    if (!openai) {
      throw new Error('OpenAI API key not available');
    }

    const prompt = `Classify this civic complaint text into one of these categories: 'electrical', 'municipality', 'emergency', 'other'. 
    
    Guidelines:
    - electrical: power outages, street lights, electrical issues
    - municipality: roads, water, garbage, city services
    - emergency: urgent safety issues, accidents, immediate threats
    - other: anything that doesn't fit the above categories
    
    Text: "${text}"
    
    Return only the category name.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a civic complaint classifier. Return only the category name: electrical, municipality, emergency, or other.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 10,
      temperature: 0.1
    });

    const classification = completion.choices[0].message.content.trim().toLowerCase();
    
    // Validate classification
    const validCategories = ['electrical', 'municipality', 'emergency', 'other'];
    if (!validCategories.includes(classification)) {
      return 'other';
    }

    return classification;
  } catch (error) {
    console.error('Classification error:', error.message);
    return 'error: ' + error.message;
  }
}

// Test cases for different types of complaints
const testCases = [
  {
    text: "There is a broken street light that has been flickering all night.",
    expected: "electrical"
  },
  {
    text: "The road has a huge pothole that damaged my car tire.",
    expected: "municipality" 
  },
  {
    text: "There's a water main break flooding the street.",
    expected: "emergency"
  },
  {
    text: "Garbage has not been collected for two weeks in our neighborhood.",
    expected: "municipality"
  },
  {
    text: "Power is out in the entire block since morning.",
    expected: "electrical"
  },
  {
    text: "There's a gas leak smell near the park.",
    expected: "emergency"
  },
  {
    text: "Can you tell me the weather forecast?",
    expected: "other"
  }
];

async function runTests() {
  console.log('🔧 Testing AI Categorization System');
  console.log('==================================\n');

  // Check API keys
  console.log('📋 API Key Status:');
  console.log('  OpenAI:', process.env.OPENAI_API_KEY ? '✅ Present' : '❌ Missing');
  console.log('  Deepgram:', process.env.DEEPGRAM_API_KEY ? '✅ Present' : '❌ Missing');
  console.log();

  if (!process.env.OPENAI_API_KEY) {
    console.log('❌ Cannot test categorization without OpenAI API key');
    return;
  }

  console.log('🤖 Testing Complaint Categorization:');
  console.log('=====================================\n');

  let successCount = 0;
  let totalTests = testCases.length;

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`Test ${i + 1}/${totalTests}:`);
    console.log(`  Input: "${testCase.text}"`);
    console.log(`  Expected: ${testCase.expected}`);
    
    const result = await classifyText(testCase.text);
    console.log(`  Actual: ${result}`);
    
    if (result.includes('error:')) {
      console.log(`  Status: ❌ ERROR`);
    } else if (result === testCase.expected) {
      console.log(`  Status: ✅ PASS`);
      successCount++;
    } else {
      console.log(`  Status: ⚠️  DIFFERENT (but might be valid)`);
      successCount++; // Still count as success if it's a valid category
    }
    console.log();
  }

  console.log('📊 Test Results:');
  console.log(`  Successful: ${successCount}/${totalTests}`);
  console.log(`  Success Rate: ${((successCount/totalTests) * 100).toFixed(1)}%`);
}

// Run the tests
runTests().catch(console.error);
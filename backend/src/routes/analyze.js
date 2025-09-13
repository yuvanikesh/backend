const express = require('express');
const multer = require('multer');
const { createClient } = require('@deepgram/sdk');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
const CivicIssue = require('../models/CivicIssue');

const router = express.Router();

// Initialize OpenAI (lazy initialization)
let openai;
let deepgram;

function initializeAPIs() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  if (!deepgram) {
    deepgram = createClient(process.env.DEEPGRAM_API_KEY);
  }
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/audio');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'audio-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/m4a'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files (WAV, MP3, M4A) are allowed'), false);
    }
  }
});

// Function to transcribe audio using Deepgram
async function transcribeAudio(audioFilePath) {
  try {
    initializeAPIs();
    const audioBuffer = fs.readFileSync(audioFilePath);
    
    const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
      audioBuffer,
      {
        model: 'nova-2',
        language: 'en',
        smart_format: true,
        punctuate: true,
        diarize: false
      }
    );

    if (error) {
      throw new Error(`Deepgram error: ${error.message}`);
    }

    return result.results.channels[0].alternatives[0].transcript;
  } catch (error) {
    console.error('Transcription error:', error);
    throw new Error(`Failed to transcribe audio: ${error.message}`);
  }
}

// Function to classify text using OpenAI
async function classifyText(text) {
  try {
    initializeAPIs();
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
    console.error('Classification error:', error);
    throw new Error(`Failed to classify text: ${error.message}`);
  }
}

// POST /analyze endpoint
router.post('/', upload.single('audio'), async (req, res) => {
  try {
    const { text } = req.body;
    const audioFile = req.file;
    
    // Validate input
    if (!text && !audioFile) {
      return res.status(400).json({
        status: 'error',
        message: 'Either text or audio file must be provided'
      });
    }

    let finalText = '';
    let audioFilename = null;

    // Process audio if provided
    if (audioFile) {
      try {
        finalText = await transcribeAudio(audioFile.path);
        audioFilename = audioFile.filename;
        
        // Clean up audio file after transcription
        fs.unlinkSync(audioFile.path);
      } catch (error) {
        // Clean up audio file on error
        if (fs.existsSync(audioFile.path)) {
          fs.unlinkSync(audioFile.path);
        }
        throw error;
      }
    } else {
      // Use provided text
      finalText = text;
    }

    // Validate that we have text to process
    if (!finalText || finalText.trim().length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No text content to analyze'
      });
    }

    // Classify the text
    const classification = await classifyText(finalText);

    // Save to MongoDB
    const civicIssue = new CivicIssue({
      originalText: finalText,
      classification: classification,
      audioFile: audioFilename
    });

    await civicIssue.save();

    // Return response
    res.json({
      status: 'success',
      text: finalText,
      category: classification,
      timestamp: civicIssue.timestamp
    });

  } catch (error) {
    console.error('Analyze endpoint error:', error);
    
    // Clean up any uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to analyze content',
      error: error.message
    });
  }
});

// GET /analyze - Get all analyzed issues
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, category } = req.query;
    
    const filter = {};
    if (category && category !== 'all') {
      filter.classification = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const issues = await CivicIssue.find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    const totalIssues = await CivicIssue.countDocuments(filter);
    const totalPages = Math.ceil(totalIssues / parseInt(limit));

    res.json({
      status: 'success',
      data: issues,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: totalIssues,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching issues:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch issues',
      error: error.message
    });
  }
});

module.exports = router;

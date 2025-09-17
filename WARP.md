# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

CivicPlatform is an **Nx monorepo** containing a Node.js/Express backend API for processing civic complaints and issues. The platform integrates with **OpenAI** for text classification and **Deepgram** for audio transcription, allowing citizens to submit complaints via text or voice. Data is stored in **MongoDB Atlas**.

## Architecture

### Backend Structure (`backend/`)
- **Express.js API** with MongoDB integration
- **Two main routes**:
  - `/api/analyze` - Core functionality for processing text/audio complaints
  - `/api/complaints` - Complaint management (currently minimal)

### Data Models
- **CivicIssue** - Stores analyzed complaints with classification (electrical, municipality, emergency, other)
- **Complaint** - Full complaint schema with location, media, status tracking, and priority

### Key Dependencies
- **AI Services**: OpenAI GPT-3.5-turbo for text classification, Deepgram Nova-2 for speech-to-text
- **Database**: MongoDB with Mongoose ODM, includes geospatial indexing for location queries
- **File Upload**: Multer for audio file handling (10MB limit)

## Development Commands

### Essential Commands
```bash
# Install dependencies
npm install

# Build the backend
npx nx build backend

# Run backend in development mode
npx nx serve backend

# Run all tests
npx nx test

# Run backend-specific tests
npx nx test backend

# Run end-to-end tests
npx nx e2e backend-e2e

# Lint the codebase
npx nx lint backend

# View project dependency graph
npx nx graph
```

### Single Test Execution
```bash
# Run a specific test file
npx nx test backend --testPathPattern=filename

# Run tests in watch mode
npx nx test backend --watch
```

### Build and Production
```bash
# Production build
npx nx build backend --configuration=production

# Check build output
ls dist/backend/
```

## Environment Setup

### Required Environment Variables (.env)
```bash
MONGODB_URI=mongodb+srv://...
OPENAI_API_KEY=sk-...
DEEPGRAM_API_KEY=...
PORT=3000
```

### Test API Connections
```bash
# Test OpenAI and Deepgram connections
python test_api.py

# Test MongoDB connection
node mongoTest.js
```

## API Endpoints

### POST /api/analyze
- **Purpose**: Classify civic complaints from text or audio
- **Accepts**: `multipart/form-data` with `text` field or `audio` file
- **Audio formats**: WAV, MP3, M4A (max 10MB)
- **Returns**: Classification (electrical/municipality/emergency/other) and processed text

### GET /api/analyze
- **Purpose**: Retrieve analyzed issues with pagination
- **Query params**: `page`, `limit`, `category`
- **Returns**: Paginated list of civic issues

## Key Implementation Details

### Audio Processing Flow
1. File upload via Multer → temporary storage
2. Deepgram transcription with Nova-2 model  
3. File cleanup after processing
4. OpenAI classification of transcribed text

### Database Considerations
- **Geospatial indexing** enabled for location-based queries
- **Compound indexes** on category+status and creation date
- **Pre-save hooks** for automatic timestamp updates

### Error Handling Patterns
- Comprehensive try/catch with cleanup for file uploads
- API initialization validation (lazy loading)
- Input validation for both text and audio inputs
- Automatic fallback to 'other' category for invalid classifications

## Development Notes

### File Structure Patterns
- Models use Mongoose schemas with validation and indexing
- Routes follow RESTful patterns with comprehensive error handling
- Middleware properly handles file uploads with type validation

### Testing Strategy  
- Python script for API connectivity testing
- Separate MongoDB connection testing
- Jest configuration set up via Nx for unit testing
- E2E testing configured for the backend

### Nx Workspace Benefits
- **Incremental builds** and caching
- **Dependency graph visualization** 
- **Code generation** capabilities for extending the platform
- **Shared TypeScript configuration** across projects
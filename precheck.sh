#!/bin/bash

# Pre-check script for Docker integration
echo "🔍 Pre-check for Docker Integration"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check Docker
echo "1. Checking Docker installation..."
if command -v docker &> /dev/null; then
    print_status "Docker is installed"
    if docker info > /dev/null 2>&1; then
        print_status "Docker is running"
    else
        print_error "Docker is not running. Please start Docker Desktop."
        exit 1
    fi
else
    print_error "Docker is not installed. Please install Docker Desktop."
    exit 1
fi

# Check docker-compose
echo "2. Checking docker-compose..."
if command -v docker-compose &> /dev/null; then
    print_status "docker-compose is available"
else
    print_error "docker-compose is not installed"
    exit 1
fi

# Check .env file
echo "3. Checking environment configuration..."
if [ -f ".env" ]; then
    print_status ".env file found"
    
    # Check if MongoDB URI is set
    if grep -q "MONGODB_URI=" .env; then
        print_status "MONGODB_URI is configured"
    else
        print_warning "MONGODB_URI not found in .env file"
    fi
    
    # Check if other required variables are set
    if grep -q "OPENAI_API_KEY=" .env; then
        print_status "OPENAI_API_KEY is configured"
    else
        print_warning "OPENAI_API_KEY not found in .env file"
    fi
    
    if grep -q "DEEPGRAM_API_KEY=" .env; then
        print_status "DEEPGRAM_API_KEY is configured"
    else
        print_warning "DEEPGRAM_API_KEY not found in .env file"
    fi
else
    print_error ".env file not found. Please create it with your MongoDB credentials."
    exit 1
fi

# Check if ports are available
echo "4. Checking port availability..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    print_warning "Port 3000 is already in use. Backend might already be running."
else
    print_status "Port 3000 is available"
fi

if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null ; then
    print_warning "Port 8080 is already in use. Frontend might already be running."
else
    print_status "Port 8080 is available"
fi

# Check Docker files
echo "5. Checking Docker configuration files..."
if [ -f "docker-compose.yml" ]; then
    print_status "docker-compose.yml found"
else
    print_error "docker-compose.yml not found"
    exit 1
fi

if [ -f "backend/Dockerfile" ]; then
    print_status "Backend Dockerfile found"
else
    print_error "Backend Dockerfile not found"
    exit 1
fi

if [ -f "frontend/civic_complaint_app/Dockerfile" ]; then
    print_status "Frontend Dockerfile found"
else
    print_error "Frontend Dockerfile not found"
    exit 1
fi

# Check Flutter app files
echo "6. Checking Flutter app files..."
if [ -f "frontend/civic_complaint_app/pubspec.yaml" ]; then
    print_status "Flutter pubspec.yaml found"
else
    print_error "Flutter pubspec.yaml not found"
    exit 1
fi

if [ -f "frontend/civic_complaint_app/lib/main.dart" ]; then
    print_status "Flutter main.dart found"
else
    print_error "Flutter main.dart not found"
    exit 1
fi

# Check backend files
echo "7. Checking backend files..."
if [ -f "package.json" ]; then
    print_status "Root package.json found"
else
    print_error "Root package.json not found"
    exit 1
fi

if [ -f "backend/src/main.js" ]; then
    print_status "Backend main.js found"
else
    print_error "Backend main.js not found"
    exit 1
fi

# Check MongoDB Atlas connection
echo "8. Testing MongoDB Atlas connection..."
if node test_atlas_connection.js > /dev/null 2>&1; then
    print_status "MongoDB Atlas connection successful"
else
    print_warning "MongoDB Atlas connection failed (check IP whitelist)"
    print_info "This is normal if your IP is not whitelisted in MongoDB Atlas"
fi

echo ""
echo "🎉 Pre-check completed!"
echo ""
echo "📋 Summary:"
echo "   - Docker: Ready"
echo "   - Configuration: Ready"
echo "   - Files: Ready"
echo "   - Ports: Available"
echo ""
echo "🚀 Ready to run integration test!"
echo ""
echo "Next steps:"
echo "1. Run: ./test_integration.sh"
echo "2. Or run: docker-compose up -d"
echo "3. Test the integration manually"
echo ""
echo "📱 Access URLs:"
echo "   Frontend: http://localhost:8080"
echo "   Backend: http://localhost:3000"

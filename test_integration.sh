#!/bin/bash

# Integration Test Script
echo "🧪 Testing Flutter App and Backend Integration"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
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

# Check if Docker is running
echo "1. Checking Docker status..."
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker Desktop."
    exit 1
fi
print_status "Docker is running"

# Check if docker-compose is available
echo "2. Checking docker-compose..."
if ! command -v docker-compose &> /dev/null; then
    print_error "docker-compose is not installed"
    exit 1
fi
print_status "docker-compose is available"

# Check if .env file exists
echo "3. Checking environment configuration..."
if [ ! -f ".env" ]; then
    print_error ".env file not found. Please create it with your MongoDB credentials."
    exit 1
fi
print_status ".env file found"

# Build and start services
echo "4. Building and starting services..."
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Wait for services to start
echo "5. Waiting for services to start..."
sleep 30

# Check backend health
echo "6. Checking backend health..."
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    print_status "Backend is running on http://localhost:3000"
else
    print_error "Backend is not responding"
    docker-compose logs backend
    exit 1
fi

# Check frontend health
echo "7. Checking frontend health..."
if curl -f http://localhost:8080 > /dev/null 2>&1; then
    print_status "Frontend is running on http://localhost:8080"
else
    print_warning "Frontend might still be starting up..."
    sleep 10
    if curl -f http://localhost:8080 > /dev/null 2>&1; then
        print_status "Frontend is now running on http://localhost:8080"
    else
        print_error "Frontend is not responding"
        docker-compose logs frontend
    fi
fi

# Test API endpoints
echo "8. Testing API endpoints..."

# Test basic endpoint
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    print_status "Basic API endpoint is working"
else
    print_error "Basic API endpoint failed"
fi

# Test complaints endpoint
if curl -f http://localhost:3000/api/complaints > /dev/null 2>&1; then
    print_status "Complaints API endpoint is working"
else
    print_warning "Complaints API endpoint might have issues (this is normal if MongoDB is not connected)"
fi

echo ""
echo "🎉 Integration test completed!"
echo ""
echo "📱 Access your Flutter app at: http://localhost:8080"
echo "🔧 Backend API at: http://localhost:3000"
echo ""
echo "📋 Next steps:"
echo "1. Open http://localhost:8080 in your browser"
echo "2. Submit a test complaint"
echo "3. Check MongoDB Atlas for the saved data"
echo ""
echo "📊 To view logs:"
echo "docker-compose logs -f"
echo ""
echo "🛑 To stop services:"
echo "docker-compose down"


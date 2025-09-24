#!/bin/bash

# Health Check Script for Civic Platform Services
# Usage: ./health_check.sh

echo "🏥 Civic Platform Health Check"
echo "=============================="
echo "$(date)"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check service health
check_service() {
    local service_name="$1"
    local url="$2"
    local expected="$3"
    
    echo -n "Checking $service_name... "
    
    # Test with curl
    response=$(curl -s -m 10 "$url" 2>/dev/null)
    curl_exit_code=$?
    
    if [ $curl_exit_code -eq 0 ] && echo "$response" | grep -q "$expected"; then
        echo -e "${GREEN}✅ HEALTHY${NC}"
        return 0
    else
        echo -e "${RED}❌ UNHEALTHY${NC}"
        echo "  Response: $response"
        return 1
    fi
}

# Check Docker services status
echo "📊 Docker Services Status:"
docker-compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
echo ""

# Check individual services
echo "🔍 Service Health Checks:"

# Backend API
check_service "Backend API (Port 3000)" "http://localhost:3000/" "Basic server working"

# Frontend Web App
check_service "Frontend Web App (Port 8080)" "http://localhost:8080/" "Civic Complaint App"

# FastAPI Bridge
check_service "FastAPI Bridge (Port 8000)" "http://localhost:8000/" "Civic Platform Bridge API is running"

# FastAPI Bridge Statistics
check_service "Bridge Statistics Endpoint" "http://localhost:8000/api/statistics" "success"

echo ""
echo "📈 Port Usage:"
lsof -i -P -n | grep LISTEN | grep -E ":(3000|8000|8080)" | awk '{print "Port " $9 " - " $1}' | sort

echo ""
echo "🔗 Service URLs:"
echo "  • Backend API: http://localhost:3000/"
echo "  • Frontend Web: http://localhost:8080/"
echo "  • FastAPI Bridge: http://localhost:8000/"
echo "  • API Documentation: http://localhost:8000/docs"

echo ""
echo "✅ Health check completed!"
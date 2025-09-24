#!/bin/bash

# Service Management Script for Civic Platform
# Usage: ./manage_services.sh [start|stop|restart|status|logs]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

show_help() {
    echo "🚀 Civic Platform Service Manager"
    echo "================================="
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  start     - Start all services"
    echo "  stop      - Stop all services"
    echo "  restart   - Restart all services"
    echo "  status    - Show service status"
    echo "  logs      - Show service logs"
    echo "  health    - Run health check"
    echo "  build     - Rebuild all services"
    echo "  help      - Show this help message"
}

start_services() {
    echo -e "${BLUE}🚀 Starting Civic Platform Services...${NC}"
    
    # Start FastAPI Bridge
    echo "Starting FastAPI Bridge..."
    cd fastapi-bridge
    if [ ! -d "venv" ]; then
        echo "Creating virtual environment..."
        python3 -m venv venv
    fi
    source venv/bin/activate
    pip install -r requirements.txt > /dev/null 2>&1
    nohup python main.py > bridge.log 2>&1 &
    echo "FastAPI Bridge PID: $!"
    cd ..
    
    # Start Docker services
    echo "Starting Docker services..."
    docker-compose up -d
    
    echo -e "${GREEN}✅ All services started!${NC}"
    echo "Wait 30 seconds for services to fully initialize, then run:"
    echo "./manage_services.sh health"
}

stop_services() {
    echo -e "${YELLOW}🛑 Stopping Civic Platform Services...${NC}"
    
    # Stop Docker services
    docker-compose down
    
    # Stop FastAPI Bridge
    pkill -f "python main.py" || echo "FastAPI Bridge was not running"
    
    echo -e "${GREEN}✅ All services stopped!${NC}"
}

restart_services() {
    echo -e "${YELLOW}🔄 Restarting Civic Platform Services...${NC}"
    stop_services
    sleep 5
    start_services
}

show_status() {
    echo -e "${BLUE}📊 Service Status${NC}"
    echo "=================="
    
    echo "Docker Services:"
    docker-compose ps
    
    echo ""
    echo "FastAPI Bridge:"
    if pgrep -f "python main.py" > /dev/null; then
        echo -e "${GREEN}✅ Running${NC} (PID: $(pgrep -f 'python main.py'))"
    else
        echo -e "${RED}❌ Not Running${NC}"
    fi
    
    echo ""
    echo "Listening Ports:"
    lsof -i -P -n | grep LISTEN | grep -E ":(3000|8000|8080)" || echo "No services listening on target ports"
}

show_logs() {
    echo -e "${BLUE}📋 Service Logs${NC}"
    echo "================"
    echo "Docker Services:"
    docker-compose logs --tail=20
    
    echo ""
    echo "FastAPI Bridge:"
    if [ -f "fastapi-bridge/bridge.log" ]; then
        tail -20 fastapi-bridge/bridge.log
    else
        echo "No FastAPI Bridge logs found"
    fi
}

build_services() {
    echo -e "${BLUE}🔧 Building Services...${NC}"
    docker-compose build
    echo -e "${GREEN}✅ Build completed!${NC}"
}

case "${1:-help}" in
    start)
        start_services
        ;;
    stop)
        stop_services
        ;;
    restart)
        restart_services
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs
        ;;
    health)
        ./health_check.sh
        ;;
    build)
        build_services
        ;;
    help|*)
        show_help
        ;;
esac
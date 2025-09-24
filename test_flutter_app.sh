#!/bin/bash

# Flutter App Test Script
# This script helps you run and test the Flutter app

echo "🚀 Flutter App Test Helper"
echo "=========================="

# Check if Flutter is installed
if ! command -v flutter &> /dev/null; then
    echo "❌ Flutter is not installed. Please install Flutter first."
    echo "   Visit: https://flutter.dev/docs/get-started/install"
    exit 1
fi

echo "✅ Flutter found: $(flutter --version | head -1)"

# Navigate to Flutter app directory
FLUTTER_DIR="/Users/yuvanikesh/backend integration/frontend/civic_complaint_app"

if [ ! -d "$FLUTTER_DIR" ]; then
    echo "❌ Flutter app directory not found: $FLUTTER_DIR"
    exit 1
fi

cd "$FLUTTER_DIR"

echo "📂 Current directory: $(pwd)"

# Check if pubspec.yaml exists
if [ ! -f "pubspec.yaml" ]; then
    echo "❌ pubspec.yaml not found in current directory"
    exit 1
fi

echo "✅ Found pubspec.yaml"

# Install dependencies
echo "📦 Installing Flutter dependencies..."
flutter pub get

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Check if backend is running
echo "🔍 Checking if backend services are running..."

if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Backend API is running on http://localhost:3000"
else
    echo "❌ Backend API is not running on http://localhost:3000"
    echo "   Please start the backend first: node backend/src/main.js"
    exit 1
fi

if curl -s http://localhost:8000 > /dev/null; then
    echo "✅ FastAPI Bridge is running on http://localhost:8000"
else
    echo "⚠️  FastAPI Bridge is not running on http://localhost:8000 (optional)"
fi

if curl -s http://localhost:3001 > /dev/null; then
    echo "✅ Web Dashboard is running on http://localhost:3001"
else
    echo "⚠️  Web Dashboard is not running on http://localhost:3001 (optional)"
fi

echo ""
echo "🎯 Ready to run Flutter app!"
echo ""
echo "Choose an option:"
echo "1. Run on available device/emulator (flutter run)"
echo "2. List available devices (flutter devices)"
echo "3. Run in web browser (flutter run -d chrome)"
echo "4. Exit"
echo ""

read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo "🚀 Running Flutter app..."
        flutter run
        ;;
    2)
        echo "📱 Available devices:"
        flutter devices
        ;;
    3)
        echo "🌐 Running Flutter app in web browser..."
        flutter run -d chrome
        ;;
    4)
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "🎉 Test completed!"
echo ""
echo "💡 Tips for testing:"
echo "- Use the complaint form to submit test data"
echo "- Check if data appears in the web dashboard at http://localhost:3001"
echo "- Verify API responses at http://localhost:8000/docs"
echo ""
#!/bin/bash

echo "📊 Metrics Dashboard Demo Setup"
echo "================================"
echo ""

# Check if running frontend only or full stack
echo "Choose setup option:"
echo "1) Frontend only (recommended for quick demo)"
echo "2) Full stack (Frontend + Backend API)"
read -p "Enter choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    echo ""
    echo "🚀 Starting Frontend..."
    cd frontend
    
    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        echo "📦 Installing dependencies..."
        npm install
    fi
    
    echo "✨ Starting React app..."
    npm start
    
elif [ "$choice" = "2" ]; then
    echo ""
    echo "🚀 Starting Full Stack..."
    
    # Start backend in background
    echo "🐍 Starting Backend API..."
    cd backend
    
    # Check if venv exists
    if [ ! -d "venv" ]; then
        echo "Creating Python virtual environment..."
        python3 -m venv venv
    fi
    
    # Activate venv and install dependencies
    source venv/bin/activate
    pip install -r requirements.txt
    
    # Start backend in background
    python main.py &
    BACKEND_PID=$!
    echo "Backend running with PID: $BACKEND_PID"
    
    # Start frontend
    cd ../frontend
    
    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        echo "📦 Installing frontend dependencies..."
        npm install
    fi
    
    echo "✨ Starting React app..."
    npm start
    
    # Cleanup function
    trap "kill $BACKEND_PID" EXIT
    
else
    echo "Invalid choice. Please run script again and choose 1 or 2."
fi

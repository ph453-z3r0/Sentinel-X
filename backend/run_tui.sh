#!/bin/bash
# SENTINEL X TUI Launcher

cd "$(dirname "$0")"

echo "🚀 Starting SENTINEL X TUI..."
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Please run: python3 -m venv venv && ./venv/bin/pip install -r requirements.txt"
    exit 1
fi

# Check if server is running
if ! curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "⚠️  API server not detected on port 8000"
    echo ""
    echo "Starting API server in background..."
    ./venv/bin/python main.py > /dev/null 2>&1 &
    SERVER_PID=$!
    echo "Server PID: $SERVER_PID"
    echo "Waiting for server to start..."
    sleep 3
    echo ""
fi

# Launch TUI
./venv/bin/python tui.py

# Cleanup
if [ ! -z "$SERVER_PID" ]; then
    echo ""
    echo "Stopping background server..."
    kill $SERVER_PID 2>/dev/null
fi

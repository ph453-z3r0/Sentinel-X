# SENTINEL X - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd "/home/ph453/SENTINEL X/backend"
./venv/bin/pip install -r requirements.txt
```

### Step 2: Start the Server
```bash
./venv/bin/python main.py
```

### Step 3: Launch TUI
```bash
# In a new terminal
./run_tui.sh
```

Or use the all-in-one launcher:
```bash
./run_tui.sh
# (automatically starts server if not running)
```

---

## 📖 Common Tasks

### Submit Evidence for Analysis
1. Launch TUI: `./run_tui.sh`
2. Select option `2` (Submit Evidence)
3. Enter case details
4. Upload file (optional)
5. View analysis results

### Check System Status
1. Launch TUI
2. Select option `1` (System Status)
3. View API and database health

### View Case Report
1. Launch TUI
2. Select option `3` (View Case Report)
3. Enter case ID
4. Review evidence and findings

---

## 🔗 Quick Links

- **TUI**: `./run_tui.sh`
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health
- **API Base**: http://localhost:8000

---

## 🆘 Troubleshooting

### Server won't start
```bash
# Check if port 8000 is in use
lsof -i :8000

# Kill existing process
kill -9 <PID>

# Restart server
./venv/bin/python main.py
```

### TUI can't connect
```bash
# Verify server is running
curl http://localhost:8000/health

# If not running, start it
./venv/bin/python main.py
```

### Dependencies missing
```bash
# Reinstall all dependencies
./venv/bin/pip install -r requirements.txt
```

---

## 📚 Documentation

- **README**: Full documentation in `README.md`
- **Walkthrough**: Implementation details in brain artifacts
- **API Docs**: Interactive docs at `/docs` endpoint

---

**Built with ❤️ for the cybersecurity community**

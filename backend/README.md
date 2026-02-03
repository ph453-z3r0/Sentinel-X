# SENTINEL X - Backend API

**Advanced Forensic Intelligence Platform**

SENTINEL X is a production-grade forensic intelligence platform that combines blockchain-based evidence integrity, neural network payload classification, OSINT triage, and graph analytics for comprehensive digital forensics and threat intelligence.

---

## 🚀 Features

### Core Capabilities

- **🔗 Forensic Hash-Chain Ledger**: Immutable evidence chain-of-custody using blockchain principles
- **🧠 Neural Payload Classifier**: ML-powered malware and payload analysis
- **🔍 OSINT Triage Engine**: Automated open-source intelligence gathering and correlation
- **📊 Graph Analytics**: Neo4j-powered relationship mapping and threat actor profiling
- **⚡ Real-time Processing**: Redis-backed caching and async task queuing
- **🐧 Linux Forensics**: Integration with industry-standard forensic tools

### Technical Stack

- **Framework**: FastAPI (Python 3.8+)
- **Databases**: 
  - Neo4j (Graph Database)
  - Redis (Cache & Queue)
- **ML/AI**: TensorFlow/PyTorch for payload classification
- **Containerization**: Docker & Docker Compose

---

## 📋 Prerequisites

- Python 3.8 or higher
- Docker and Docker Compose
- Neo4j 4.x or higher
- Redis 6.x or higher

---

## 🛠️ Installation

### 1. Clone the Repository

```bash
cd "/home/ph453/SENTINEL X/backend"
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# API Configuration
API_HOST=0.0.0.0
API_PORT=8000

# Neo4j Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0

# Security
SECRET_KEY=your_secret_key_here
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start Infrastructure (Docker)

```bash
docker-compose up -d
```

This will start:
- Neo4j on port 7474 (HTTP) and 7687 (Bolt)
- Redis on port 6379

---

## 🚀 Running the Application

### Development Mode

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Using Docker

```bash
docker build -t sentinel-x-backend .
docker run -p 8000:8000 sentinel-x-backend
```

---

## 🖥️ Terminal User Interface (TUI)

SENTINEL X includes a beautiful, interactive Terminal User Interface for easy access to all features.

### Quick Start

```bash
./run_tui.sh
```

The launcher script automatically:
- Checks if the API server is running
- Starts the server if needed
- Launches the interactive TUI
- Handles cleanup on exit

### Manual Launch

```bash
# Terminal 1: Start API server
./venv/bin/python main.py

# Terminal 2: Start TUI
./venv/bin/python tui.py
```

### TUI Features

- **📊 System Status** - Real-time health monitoring
- **🔍 Evidence Analysis** - Interactive evidence submission with file upload
- **📄 Case Reports** - View comprehensive case information
- **🔗 Intelligence Correlation** - Cross-reference threat intelligence
- **📋 Case Management** - Browse and manage forensic cases
- **⚙️ API Access** - Quick links to interactive documentation

### TUI Screenshot

```
╔═══════════════════════════════════════════════════════════════╗
║              Advanced Forensic Intelligence Platform          ║
╚═══════════════════════════════════════════════════════════════╝

╭─────────────────── Main Menu ───────────────────╮
│ 1    📊 System Status & Health Check            │
│ 2    🔍 Submit Evidence for Analysis            │
│ 3    📄 View Case Report                        │
│ 4    🔗 Intelligence Correlation                │
│ 5    📋 List Recent Cases                       │
│ 6    ⚙️  API Documentation                      │
│ 0    🚪 Exit                                    │
╰─────────────────────────────────────────────────╯
```

---

## 📚 API Documentation

Once the server is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

#### Intelligence API (`/api/v1/intelligence`)

- `POST /analyze` - Submit evidence for analysis
- `GET /report/{case_id}` - Retrieve analysis report
- `POST /correlate` - Cross-reference intelligence data

#### Forensic Hash-Chain (`/api/v1/hashchain`)

- `POST /evidence` - Add evidence to chain
- `GET /verify/{evidence_id}` - Verify evidence integrity
- `GET /chain/{case_id}` - Retrieve full chain for case

#### OSINT Triage (`/api/v1/osint`)

- `POST /scan` - Initiate OSINT scan
- `GET /results/{scan_id}` - Retrieve scan results
- `POST /enrich` - Enrich data with OSINT

#### Graph Analytics (`/api/v1/graph`)

- `POST /entity` - Add entity to graph
- `GET /relationships/{entity_id}` - Query relationships
- `POST /query` - Execute Cypher query

---

## 🏗️ Project Structure

```
backend/
├── api/
│   └── v1/
│       ├── intelligence.py    # Intelligence analysis endpoints
│       ├── hashchain.py       # Evidence chain endpoints
│       ├── osint.py           # OSINT triage endpoints
│       └── graph.py           # Graph analytics endpoints
├── core/
│   ├── hashchain.py           # Blockchain-based evidence ledger
│   ├── neural_classifier.py   # ML payload classifier
│   ├── osint_engine.py        # OSINT automation
│   ├── graph_engine.py        # Neo4j graph operations
│   └── forensic_tools.py      # Linux forensic tool integrations
├── db/
│   ├── neo4j.py              # Neo4j connection manager
│   └── redis.py              # Redis connection manager
├── models/
│   ├── evidence.py           # Evidence data models
│   └── intelligence.py       # Intelligence data models
├── services/
│   ├── analysis.py           # Analysis orchestration
│   ├── correlation.py        # Data correlation service
│   └── reporting.py          # Report generation
├── config/
│   └── settings.py           # Application configuration
├── main.py                   # FastAPI application entry point
├── requirements.txt          # Python dependencies
├── Dockerfile               # Docker container definition
└── docker-compose.yml       # Multi-container orchestration
```

---

## 🧪 Testing

### Run Demo

```bash
python demo.py
```

This will demonstrate:
- Evidence submission to hash-chain
- Payload classification
- OSINT data enrichment
- Graph relationship mapping

---

## 🔒 Security Considerations

- All evidence submissions are cryptographically hashed
- Chain-of-custody is immutable and verifiable
- API authentication required for production use
- Sensitive data encrypted at rest
- Audit logging for all operations

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🆘 Support

For issues, questions, or contributions, please open an issue on the repository.

---

## 🔮 Roadmap

- [ ] Advanced ML models for zero-day detection
- [ ] Integration with MITRE ATT&CK framework
- [ ] Real-time threat intelligence feeds
- [ ] Automated incident response playbooks
- [ ] Multi-tenant support
- [ ] Advanced visualization dashboard

---

**Built with ❤️ for the cybersecurity community**

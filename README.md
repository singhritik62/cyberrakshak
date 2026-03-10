
# 🛡️ CyberRakshak

**India's Community-Powered Cyber Defense Network**

A comprehensive cybersecurity platform that empowers citizens to report cybercrimes, provides AI-powered threat detection, and offers real-time cyber threat intelligence for India's digital safety.

## 🌟 Features

### Core Functionality
- **Cybercrime Reporting Portal** - Easy-to-use interface for reporting fraud, scams, and cybercrimes
- **AI-Powered Scam Detection** - Advanced ML models to identify phishing URLs, malicious content, and scam patterns
- **Real-time Cyber Threat Map** - Interactive visualization of cyber threats across India
- **Community Alert System** - Real-time notifications for emerging threats
- **URL/SMS/Email Scanner** - Instant analysis of suspicious links and messages

### Intelligence Engine
- **Pattern Recognition** - AI detects scam patterns and emerging fraud trends
- **Threat Classification** - Automatic categorization of cybercrime reports
- **Predictive Analytics** - Forecast potential cyber attack hotspots
- **Network Visualization** - Interactive graphs showing fraud networks and connections

### Dashboard & Analytics
- **Command Center Dashboard** - Real-time monitoring of cyber threats
- **Regional Risk Analysis** - State and city-level threat assessments
- **Financial Impact Tracking** - Monitor money saved through prevention
- **Performance Metrics** - Track scam prevention effectiveness

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   AI Service    │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (FastAPI)     │
│                 │    │                 │    │                 │
│ • Dashboard     │    │ • REST API      │    │ • ML Models     │
│ • Maps          │    │ • WebSocket     │    │ • Text Analysis │
│ • Real-time UI  │    │ • Authentication │    │ • URL Scanning  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Database      │
                    │   (MongoDB)     │
                    │                 │
                    │ • Reports       │
                    │ • Threats       │
                    │ • Users         │
                    │ • Analytics     │
                    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for AI service)

### One-Click Deployment
```bash
# Clone the repository
git clone https://github.com/cyberrakshak/platform.git
cd cyberrakshak

# Deploy all services
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### Manual Setup

#### Backend Setup
```bash
cd backend
npm install
npm start
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

#### AI Service Setup
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Reports
- `GET /api/reports` - Get all reports (admin)
- `POST /api/reports` - Submit new report
- `GET /api/reports/my-reports` - Get user's reports

### Threat Intelligence
- `GET /api/threats` - Get active threats
- `GET /api/alerts` - Get community alerts
- `GET /api/stats` - Get dashboard statistics
- `GET /api/stats/map` - Get map data

### Analysis
- `POST /api/check` - Analyze URL/phone/email for threats

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/cyberrakshak
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
```

#### AI Service (.env)
```env
PYTHONPATH=/app
MODEL_CACHE_DIR=/app/models
```

## 🐳 Docker Deployment

```bash
# Build and run all services
docker-compose -f docker-compose.yml up --build

# Run in background
docker-compose -f docker-compose.yml up -d

# View logs
docker-compose -f docker-compose.yml logs -f

# Stop services
docker-compose -f docker-compose.yml down
```

## ☁️ Kubernetes Deployment

```bash
# Create namespace
kubectl create namespace cyberrakshak

# Apply configurations
kubectl apply -f k8s/config.yaml
kubectl apply -f k8s/mongodb.yaml
kubectl apply -f k8s/backend.yaml
# ... apply other manifests

# Check status
kubectl get pods -n cyberrakshak
```

## 🤖 AI Models

The platform uses state-of-the-art ML models for threat detection:

- **Phishing Detection**: Fine-tuned transformer models for email analysis
- **Text Classification**: Multi-label classification for scam pattern recognition
- **URL Analysis**: Custom heuristics + ML for malicious link detection
- **Network Analysis**: Graph algorithms for fraud network identification

## 📈 Data Sources

The platform integrates data from:
- Government cybercrime databases
- NCRB crime statistics
- Public phishing feeds
- Malware domain blacklists
- Community reports
- Social media monitoring

## 🔒 Security Features

- **JWT Authentication** with refresh tokens
- **Rate Limiting** on all endpoints
- **Input Validation** and sanitization
- **Encrypted Reports** storage
- **Blockchain Hashing** for report integrity
- **HTTPS Everywhere** in production

## 📱 Mobile Support

- Responsive design for all screen sizes
- Progressive Web App (PWA) capabilities
- Offline report submission
- Push notifications for alerts

## 🤝 Contributing

We welcome contributions from cybersecurity experts, developers, and concerned citizens.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Standards
- ESLint for JavaScript
- Black for Python
- Pre-commit hooks for quality checks

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Indian cybersecurity community
- Open-source ML models and datasets
- Government agencies providing data
- All contributors and users

## 📞 Contact

- **Website**: https://cyberrakshak.com
- **Email**: contact@cyberrakshak.com
- **Twitter**: @cyberrakshak
- **Emergency Hotline**: 1930 (Cyber Crime Helpline)

---

**Together, we can make India's cyberspace safer.** 🛡️🇮🇳

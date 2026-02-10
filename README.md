# Solar Industry Monitoring Dashboard

A professional, industrial-grade monitoring system for solar power plants built with React, TypeScript, and Tailwind CSS.

![Dashboard Preview](https://img.shields.io/badge/Status-Production_Ready-brightgreen)
![React](https://img.shields.io/badge/React-19.2.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1.17-cyan)

## 🌟 Features

### Part 1: UI/UX & Frontend
- ✅ **Dark Mode Theme**: High-tech energy sector aesthetic with gradient backgrounds
- ✅ **KPI Dashboard**: 4 real-time metrics cards
  - Instant Power (kW)
  - Daily Energy Yield (kWh)
  - Performance Ratio (%)
  - System Efficiency (%)
- ✅ **Real-time Line Chart**: Power Output vs Theoretical Maximum using Recharts
- ✅ **Sidebar**: Site selection with plant status indicators
- ✅ **Live Alerts Feed**: System notifications and maintenance alerts
- ✅ **Fully Responsive**: Optimized for Mobile, Tablet, and Desktop

### Part 2: Data Simulation & Logic
- ✅ **Bell Curve Power Generation**: Realistic solar output from 06:00 to 18:00, peaking at 12:00
- ✅ **Performance Ratio Calculation**: PR = (Actual Yield / Nominal Yield) × 100
- ✅ **Cloud Cover Simulation**: 5-10% random efficiency drops for realistic data
- ✅ **Real-time Updates**: Data refreshes every 5 seconds

### Part 3: Architecture & Scalability
Comprehensive technical documentation included in code comments covering:
- MQTT/WebSocket integration for IoT hardware
- Time-Series Database recommendations (InfluxDB/TimescaleDB)
- Microservices architecture for 1,000+ solar plants

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## 📊 Technical Stack

| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| TypeScript | Type Safety |
| Tailwind CSS | Styling |
| Recharts | Data Visualization |
| Vite | Build Tool |

## 📁 Project Structure

```
src/
├── components/
│   ├── KPICard.tsx           # Metric display cards
│   ├── PowerChart.tsx        # Real-time power chart
│   ├── Sidebar.tsx           # Plant selection sidebar
│   └── AlertsFeed.tsx        # Live alerts component
├── utils/
│   ├── solarDataSimulator.ts # Data generation & calculations
│   └── cn.ts                 # Utility functions
├── types/
│   └── solar.ts              # TypeScript interfaces
├── App.tsx                   # Main dashboard
├── main.tsx                  # Entry point
└── index.css                 # Global styles
```

## 🔧 Data Simulation Details

### Bell Curve Algorithm
The power generation follows a Gaussian distribution:
```
P(t) = P_max × exp(-((t - t_peak)²) / (2 × σ²))
```

Where:
- `P_max` = 500 kW (peak capacity)
- `t_peak` = 12:00 (solar noon)
- `σ` = 3.5 (controls curve width)

### Performance Ratio
```
PR = (Actual Daily Yield / Theoretical Daily Yield) × 100
```

### Cloud Cover Effects
- 30% probability of cloud coverage at any time
- 5-10% power reduction when clouds are present
- Minor atmospheric variations (1-3%)

## 🏗️ Scalability Architecture

### For 1,000+ Solar Plants

#### 1. Real-time IoT Connection
**MQTT Broker**: Eclipse Mosquitto (clustered)
- Topic: `solar/{plant_id}/{metric}`
- QoS Level 1 for guaranteed delivery
- TLS encryption for security

**WebSocket Service**: Socket.io with Redis adapter
- Bi-directional communication
- Room-based broadcasting (1 room per plant)
- Horizontal scaling with sticky sessions

#### 2. Time-Series Database
**Primary: InfluxDB**
- Retention policies:
  - Raw data: 7 days (1-second resolution)
  - 1-minute aggregates: 90 days
  - 1-hour aggregates: 5 years
  - Daily aggregates: Infinite
- Compression ratio: 90%+
- Storage: ~500 GB/year for 1000 plants

**Alternative: TimescaleDB**
- PostgreSQL extension
- Automatic partitioning
- Better for complex JOINs

#### 3. Microservices Components

```
┌─────────────────┐
│  Solar Plants   │
│   (1000+)       │
└────────┬────────┘
         │
    ┌────▼────┐
    │  MQTT   │
    │ Broker  │
    └────┬────┘
         │
    ┌────▼────────────┐
    │  Data Ingestion │
    │  Service (Kafka)│
    └────┬────────────┘
         │
    ┌────▼────────┐
    │  Time-Series│
    │   Writer    │
    └────┬────────┘
         │
    ┌────▼─────────┐
    │   InfluxDB   │
    └────┬─────────┘
         │
    ┌────▼─────────┐
    │ API Gateway  │
    │   (Kong)     │
    └────┬─────────┘
         │
    ┌────▼──────────┐
    │  WebSocket    │
    │   Service     │
    └────┬──────────┘
         │
    ┌────▼──────────┐
    │   Dashboard   │
    │   (React)     │
    └───────────────┘
```

#### Services:
1. **Data Ingestion** (Node.js + Kafka): Message validation & normalization
2. **Time-Series Writer** (Go): Batch writes to InfluxDB
3. **Analytics Service** (Python): ML-based anomaly detection
4. **API Gateway** (Kong): Rate limiting, authentication, caching
5. **WebSocket Service** (Socket.io): Real-time dashboard updates
6. **Frontend** (React): CDN-hosted static assets

#### Deployment:
- **Container Orchestration**: Kubernetes
- **Auto-scaling**: HPA based on CPU/memory
- **Multi-region**: AWS (primary) + GCP (backup)
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack

## 🎨 UI Features

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Color Palette
- Background: Gray-900 to Black gradient
- Primary: Cyan-500 (Live data)
- Secondary: Purple-400 (Theoretical data)
- Accent Colors:
  - Blue: Instant Power
  - Green: Energy Yield
  - Yellow: Performance Ratio
  - Purple: System Efficiency

### Animations
- Real-time pulse indicator
- Smooth chart transitions
- Hover effects on cards
- Auto-refreshing data (5s interval)

## 📈 Performance Optimization

- **Code Splitting**: Lazy load components
- **Memoization**: React.memo for expensive renders
- **Data Sampling**: Chart displays every 30 minutes (96 points)
- **Debouncing**: Limit re-renders on data updates

## 🔐 Security Considerations (Production)

- JWT authentication for API access
- MQTT TLS/SSL encryption
- Rate limiting (1000 req/min per API key)
- CORS configuration
- Input validation and sanitization
- Environment variables for sensitive data

## 🚦 Future Enhancements

- [ ] Historical data comparison
- [ ] Weather forecast integration
- [ ] Predictive maintenance AI
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Export to PDF/Excel
- [ ] Custom alert thresholds
- [ ] User role management

## 📝 License

MIT License - feel free to use for commercial or personal projects.

## 👨‍💻 Developer Notes

This dashboard demonstrates:
- Modern React patterns (hooks, functional components)
- TypeScript best practices
- Responsive design principles
- Real-time data visualization
- Scalable architecture design
- Production-ready code structure

Built as a full-stack demonstration combining:
- Frontend development expertise
- Electrical engineering knowledge (solar systems)
- DevOps & infrastructure design
- IoT integration patterns

---

**Built with ⚡ by a Full-Stack Developer & Electrical Engineer**

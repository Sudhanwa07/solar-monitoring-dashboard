/**
 * SOLAR INDUSTRY MONITORING DASHBOARD
 * A professional, industrial-grade monitoring system for solar power plants
 * 
 * PART 3: ARCHITECTURE & SCALABILITY SUMMARY
 * 
 * ===========================================
 * 1. REAL-TIME IoT HARDWARE CONNECTION
 * ===========================================
 * 
 * MQTT Integration:
 * - Use MQTT.js client library to subscribe to solar inverter topics
 * - Topic structure: solar/{plant_id}/{metric} (e.g., solar/plant-01/power)
 * - QoS Level 1 for guaranteed delivery of critical metrics
 * - Implement reconnection logic with exponential backoff
 * - Message format: JSON with timestamp, value, and unit
 * 
 * Example MQTT Setup:
 * ```javascript
 * import mqtt from 'mqtt';
 * const client = mqtt.connect('mqtt://broker.example.com:1883', {
 *   clientId: 'solar-dashboard-' + Math.random().toString(16).substr(2, 8),
 *   username: 'dashboard_user',
 *   password: process.env.MQTT_PASSWORD,
 *   keepalive: 60,
 * });
 * 
 * client.subscribe('solar/+/power');
 * client.on('message', (topic, message) => {
 *   const data = JSON.parse(message.toString());
 *   updateDashboard(data);
 * });
 * ```
 * 
 * WebSocket Integration:
 * - Use Socket.io or native WebSocket for bi-directional communication
 * - Server sends real-time updates every 1-5 seconds
 * - Client sends commands for inverter control
 * - Implement heartbeat mechanism to detect connection loss
 * - Use binary format (Protocol Buffers) for high-frequency data
 * 
 * Hardware Connection Flow:
 * Solar Inverter → Edge Gateway (MQTT Client) → MQTT Broker → Backend Service → WebSocket → Dashboard
 * 
 * ===========================================
 * 2. TIME-SERIES DATABASE RECOMMENDATION
 * ===========================================
 * 
 * PRIMARY: InfluxDB
 * - Purpose-built for time-series data
 * - Compression ratio: 90%+ for solar data
 * - Built-in downsampling and retention policies
 * - Flux query language optimized for temporal analysis
 * 
 * Schema Design:
 * ```
 * Measurement: solar_power
 * Tags: plant_id, inverter_id, location
 * Fields: power_kw, voltage, current, temperature
 * Timestamp: nanosecond precision
 * 
 * Retention Policies:
 * - Raw data: 7 days (1-second resolution)
 * - 1-minute aggregates: 90 days
 * - 1-hour aggregates: 5 years
 * - Daily aggregates: Infinite
 * ```
 * 
 * ALTERNATIVE: TimescaleDB
 * - PostgreSQL extension - familiar SQL interface
 * - Automatic partitioning by time
 * - Continuous aggregates for pre-computed rollups
 * - Better for complex JOINs with relational data
 * 
 * Storage Calculation:
 * - 1000 plants × 10 inverters × 60 metrics/min × 8 bytes ≈ 4.8 MB/min
 * - Daily: ~7 GB raw data
 * - Yearly (with compression): ~500 GB
 * 
 * ===========================================
 * 3. SCALING TO 1,000+ SOLAR PLANTS
 * ===========================================
 * 
 * MICROSERVICES ARCHITECTURE:
 * 
 * A. Data Ingestion Service (Node.js + Kafka)
 *    - Consumes MQTT messages from all plants
 *    - Validates and normalizes data
 *    - Publishes to Kafka topics by region
 *    - Horizontal scaling: 1 instance per 100 plants
 * 
 * B. Time-Series Writer Service (Go/Rust)
 *    - Subscribes to Kafka topics
 *    - Batch writes to InfluxDB (10,000 points/batch)
 *    - Handles backpressure and retry logic
 *    - Scaling: Based on write throughput
 * 
 * C. Analytics Service (Python + FastAPI)
 *    - Performance Ratio calculations
 *    - Anomaly detection (ML models)
 *    - Forecast generation
 *    - Scaling: Function-based (AWS Lambda/GCP Cloud Functions)
 * 
 * D. API Gateway (Kong/Envoy)
 *    - Rate limiting: 1000 req/min per API key
 *    - Authentication: JWT with short expiry
 *    - Caching: Redis for frequently accessed data
 *    - Load balancing across backend instances
 * 
 * E. WebSocket Service (Socket.io + Redis Adapter)
 *    - Maintains persistent connections to dashboards
 *    - Redis pub/sub for multi-instance coordination
 *    - Room-based broadcasting (1 room per plant)
 *    - Scaling: Sticky sessions with load balancer
 * 
 * F. Frontend Service (React + CDN)
 *    - Static assets on CloudFront/Cloudflare
 *    - Code splitting: Load plant data on-demand
 *    - Service Worker for offline capability
 *    - Progressive loading: Show data as it arrives
 * 
 * DATA FLOW:
 * ```
 * Solar Plant → MQTT Broker (Clustered) → Kafka (Partitioned by plant_id)
 *       ↓
 * Time-Series Writer → InfluxDB (Clustered) ← API Service ← WebSocket ← Dashboard
 *       ↓
 * Analytics Service → PostgreSQL (Metadata) → Cache (Redis)
 * ```
 * 
 * DEPLOYMENT:
 * - Kubernetes for container orchestration
 * - Horizontal Pod Autoscaler (HPA) based on CPU/memory
 * - Regional deployments to reduce latency
 * - Multi-cloud strategy (AWS primary, GCP backup)
 * 
 * MONITORING:
 * - Prometheus for metrics collection
 * - Grafana for operations dashboard
 * - ELK Stack for centralized logging
 * - PagerDuty for critical alerts
 * 
 * COST OPTIMIZATION:
 * - Use spot instances for analytics workloads
 * - Compress historical data (GZIP + Parquet)
 * - Archive old data to S3 Glacier
 * - Implement data lifecycle policies
 */

import { useState, useEffect } from 'react';
import { KPICard } from './components/KPICard';
import { PowerChart } from './components/PowerChart';
import { Sidebar } from './components/Sidebar';
import { AlertsFeed } from './components/AlertsFeed';
import { generateDayData, calculateKPIs, generateAlerts } from './utils/solarDataSimulator';
import { SolarDataPoint, KPIData, SolarPlant, Alert } from './types/solar';

// Mock solar plants data
const solarPlants: SolarPlant[] = [
  { id: 'plant-01', name: 'Desert Sun Array', location: 'Arizona, USA', capacity: 500, status: 'online' },
  { id: 'plant-02', name: 'Valley View Farm', location: 'California, USA', capacity: 350, status: 'online' },
  { id: 'plant-03', name: 'Mountain Peak Solar', location: 'Colorado, USA', capacity: 450, status: 'maintenance' },
  { id: 'plant-04', name: 'Coastal Energy Park', location: 'Texas, USA', capacity: 600, status: 'online' },
];

export function App() {
  const [selectedPlant, setSelectedPlant] = useState<string>('plant-01');
  const [solarData, setSolarData] = useState<SolarDataPoint[]>([]);
  const [kpiData, setKpiData] = useState<KPIData>({
    instantPower: 0,
    dailyYield: 0,
    performanceRatio: 0,
    systemEfficiency: 0,
  });
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Initialize data on component mount
  useEffect(() => {
    const data = generateDayData();
    setSolarData(data);
    const kpis = calculateKPIs(data);
    setKpiData(kpis);
    setAlerts(generateAlerts(kpis.instantPower, kpis.performanceRatio));
  }, [selectedPlant]);

  // Simulate real-time updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      
      // Regenerate data to simulate live updates with new cloud cover patterns
      const data = generateDayData();
      setSolarData(data);
      
      const kpis = calculateKPIs(data);
      setKpiData(kpis);
      setAlerts(generateAlerts(kpis.instantPower, kpis.performanceRatio));
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedPlant]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 p-2">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white md:text-2xl">Solar Industry Monitor</h1>
                <p className="text-sm text-gray-400">Real-time Performance Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <p className="text-sm text-gray-400">Last Updated</p>
                <p className="text-sm font-medium text-white">{currentTime.toLocaleTimeString()}</p>
              </div>
              <div className="flex h-3 w-3 items-center justify-center">
                <span className="absolute inline-flex h-3 w-3 animate-ping rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Sidebar - Plant Selection */}
          <div className="lg:col-span-3">
            <Sidebar
              plants={solarPlants}
              selectedPlantId={selectedPlant}
              onSelectPlant={setSelectedPlant}
            />
          </div>

          {/* Main Dashboard Area */}
          <div className="lg:col-span-9">
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KPICard
                  title="Instant Power"
                  value={kpiData.instantPower}
                  unit="kW"
                  color="blue"
                  trend="up"
                  icon={
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  }
                />
                <KPICard
                  title="Daily Energy Yield"
                  value={kpiData.dailyYield}
                  unit="kWh"
                  color="green"
                  trend="up"
                  icon={
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  }
                />
                <KPICard
                  title="Performance Ratio"
                  value={kpiData.performanceRatio}
                  unit="%"
                  color="yellow"
                  trend="stable"
                  icon={
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  }
                />
                <KPICard
                  title="System Efficiency"
                  value={kpiData.systemEfficiency}
                  unit="%"
                  color="purple"
                  trend="up"
                  icon={
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                />
              </div>

              {/* Power Chart */}
              <PowerChart data={solarData} />

              {/* Alerts Feed - Mobile/Tablet */}
              <div className="lg:hidden">
                <AlertsFeed alerts={alerts} />
              </div>
            </div>
          </div>
        </div>

        {/* Alerts Feed - Desktop (Fixed Position) */}
        <div className="fixed bottom-6 right-6 hidden w-80 lg:block">
          <AlertsFeed alerts={alerts} />
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-gray-800 bg-gray-900/50 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-gray-400">
              © 2024 Solar Industry Monitor. Built with React, TypeScript & Tailwind CSS.
            </p>
            <div className="flex gap-4">
              <span className="text-xs text-gray-500">IoT Ready</span>
              <span className="text-xs text-gray-500">•</span>
              <span className="text-xs text-gray-500">Real-time Analytics</span>
              <span className="text-xs text-gray-500">•</span>
              <span className="text-xs text-gray-500">Scalable Architecture</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

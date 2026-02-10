import { SolarDataPoint, KPIData, Alert } from '../types/solar';

/**
 * PART 2: DATA SIMULATION & LOGIC
 * 
 * This module simulates realistic solar power generation data following a bell curve
 * with cloud cover effects and performance ratio calculations.
 */

// Solar plant configuration
const PLANT_CONFIG = {
  peakPower: 500, // kW (nominal capacity)
  efficiency: 0.85, // System efficiency baseline
  sunrise: 6, // 06:00
  sunset: 18, // 18:00
  peakHour: 12, // 12:00 (solar noon)
};

/**
 * Generate bell curve power output based on time of day
 * Formula: P(t) = P_max * exp(-((t - t_peak)^2) / (2 * σ^2))
 */
function calculateTheoreticalPower(hour: number): number {
  if (hour < PLANT_CONFIG.sunrise || hour >= PLANT_CONFIG.sunset) {
    return 0;
  }

  const sigma = 3.5; // Controls the width of the bell curve
  const timeDiff = hour - PLANT_CONFIG.peakHour;
  const gaussianFactor = Math.exp(-(timeDiff ** 2) / (2 * sigma ** 2));
  
  return PLANT_CONFIG.peakPower * gaussianFactor;
}

/**
 * Apply cloud cover effect - introduces 5-10% random efficiency drops
 */
function applyCloudCover(theoreticalPower: number, _timestamp: number): number {
  // Use timestamp for semi-consistent cloud patterns (for future deterministic cloud simulation)
  // const cloudSeed = Math.sin(timestamp / 10000) * 0.5 + 0.5;
  
  // Random cloud events (30% chance of clouds at any given time)
  if (Math.random() < 0.3) {
    const cloudImpact = 0.05 + Math.random() * 0.05; // 5-10% reduction
    return theoreticalPower * (1 - cloudImpact);
  }
  
  // Minor atmospheric effects (1-3% variation)
  const atmosphericVariation = 0.97 + Math.random() * 0.03;
  return theoreticalPower * atmosphericVariation;
}

/**
 * Generate 24-hour solar data with realistic patterns
 */
export function generateDayData(): SolarDataPoint[] {
  const dataPoints: SolarDataPoint[] = [];
  const now = new Date();
  
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const decimalHour = hour + minute / 60;
      const theoreticalPower = calculateTheoreticalPower(decimalHour);
      const timestamp = now.getTime() + (hour * 60 + minute) * 60000;
      
      dataPoints.push({
        time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
        hour: decimalHour,
        actualPower: applyCloudCover(theoreticalPower, timestamp),
        theoreticalPower: theoreticalPower,
      });
    }
  }
  
  return dataPoints;
}

/**
 * Get current solar data point based on current time
 */
export function getCurrentSolarData(allData: SolarDataPoint[]): SolarDataPoint {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = Math.floor(now.getMinutes() / 15) * 15;
  const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
  
  const currentData = allData.find(d => d.time === timeString);
  return currentData || allData[0];
}

/**
 * Calculate Performance Ratio (PR)
 * PR = (Actual Yield / Nominal Yield) × 100
 */
export function calculatePerformanceRatio(actualYield: number, nominalYield: number): number {
  if (nominalYield === 0) return 0;
  return (actualYield / nominalYield) * 100;
}

/**
 * Calculate daily totals and KPIs
 */
export function calculateKPIs(data: SolarDataPoint[]): KPIData {
  // Filter for daylight hours only
  const daylightData = data.filter(d => d.hour >= PLANT_CONFIG.sunrise && d.hour < PLANT_CONFIG.sunset);
  
  // Calculate daily energy yield (kWh) - integrate power over time
  const timeInterval = 0.25; // 15 minutes = 0.25 hours
  const dailyYield = daylightData.reduce((sum, point) => sum + point.actualPower * timeInterval, 0);
  const theoreticalYield = daylightData.reduce((sum, point) => sum + point.theoreticalPower * timeInterval, 0);
  
  // Get current instant power
  const currentData = getCurrentSolarData(data);
  const instantPower = currentData.actualPower;
  
  // Calculate Performance Ratio
  const performanceRatio = calculatePerformanceRatio(dailyYield, theoreticalYield);
  
  // System efficiency (actual vs peak capacity)
  const systemEfficiency = theoreticalYield > 0 
    ? (dailyYield / (PLANT_CONFIG.peakPower * 12)) * 100 // 12 hours of operation
    : 0;
  
  return {
    instantPower: Number(instantPower.toFixed(2)),
    dailyYield: Number(dailyYield.toFixed(2)),
    performanceRatio: Number(performanceRatio.toFixed(2)),
    systemEfficiency: Number(systemEfficiency.toFixed(2)),
  };
}

/**
 * Generate realistic system alerts
 */
export function generateAlerts(_currentPower: number, performanceRatio: number): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date();
  
  // Low performance alert
  if (performanceRatio < 90 && performanceRatio > 0) {
    alerts.push({
      id: 'alert-pr-low',
      type: 'warning',
      message: `Performance Ratio below optimal: ${performanceRatio.toFixed(1)}%`,
      timestamp: new Date(now.getTime() - 5 * 60000),
      plantId: 'plant-01',
    });
  }
  
  // Cloud cover detected
  const currentHour = now.getHours();
  if (currentHour >= 8 && currentHour <= 16 && Math.random() > 0.7) {
    alerts.push({
      id: 'alert-cloud',
      type: 'info',
      message: 'Intermittent cloud cover detected - output may vary',
      timestamp: new Date(now.getTime() - 12 * 60000),
      plantId: 'plant-01',
    });
  }
  
  // Maintenance reminder
  if (Math.random() > 0.8) {
    alerts.push({
      id: 'alert-maintenance',
      type: 'info',
      message: 'Scheduled panel cleaning due in 3 days',
      timestamp: new Date(now.getTime() - 30 * 60000),
      plantId: 'plant-01',
    });
  }
  
  // Optimal performance
  if (performanceRatio >= 95) {
    alerts.push({
      id: 'alert-optimal',
      type: 'info',
      message: 'System operating at optimal efficiency',
      timestamp: new Date(now.getTime() - 2 * 60000),
      plantId: 'plant-01',
    });
  }
  
  return alerts;
}

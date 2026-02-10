export interface SolarDataPoint {
  time: string;
  hour: number;
  actualPower: number;
  theoreticalPower: number;
}

export interface KPIData {
  instantPower: number;
  dailyYield: number;
  performanceRatio: number;
  systemEfficiency: number;
}

export interface SolarPlant {
  id: string;
  name: string;
  location: string;
  capacity: number;
  status: 'online' | 'offline' | 'maintenance';
}

export interface Alert {
  id: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: Date;
  plantId: string;
}

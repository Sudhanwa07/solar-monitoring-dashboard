import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { SolarDataPoint } from '../types/solar';

interface PowerChartProps {
  data: SolarDataPoint[];
}

export function PowerChart({ data }: PowerChartProps) {
  // Sample data every 30 minutes for cleaner display
  const chartData = data.filter((_, index) => index % 2 === 0);

  return (
    <div className="rounded-xl border border-gray-800 bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-6 backdrop-blur-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Power Output - 24 Hour Cycle</h2>
          <p className="mt-1 text-sm text-gray-400">Real-time vs Theoretical Maximum</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-cyan-400"></div>
            <span className="text-sm text-gray-300">Actual Power</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-purple-400"></div>
            <span className="text-sm text-gray-300">Theoretical Max</span>
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorTheoretical" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
          <XAxis 
            dataKey="time" 
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            tickFormatter={(value) => {
              const parts = value.split(':');
              return `${parts[0]}:00`;
            }}
            interval={3}
          />
          <YAxis 
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#fff'
            }}
            labelStyle={{ color: '#9ca3af' }}
            formatter={(value: number | undefined) => value !== undefined ? [`${value.toFixed(2)} kW`, ''] : ['', '']}
          />
          <Area
            type="monotone"
            dataKey="theoreticalPower"
            stroke="#a78bfa"
            strokeWidth={2}
            fill="url(#colorTheoretical)"
            name="Theoretical Max"
            dot={false}
          />
          <Area
            type="monotone"
            dataKey="actualPower"
            stroke="#22d3ee"
            strokeWidth={2}
            fill="url(#colorActual)"
            name="Actual Power"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      
      <div className="mt-4 grid grid-cols-2 gap-4 border-t border-gray-700 pt-4 md:grid-cols-4">
        <div className="text-center">
          <p className="text-xs text-gray-400">Peak Time</p>
          <p className="mt-1 text-lg font-semibold text-white">12:00</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">Operating Hours</p>
          <p className="mt-1 text-lg font-semibold text-white">06:00 - 18:00</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">Peak Capacity</p>
          <p className="mt-1 text-lg font-semibold text-white">500 kW</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">Data Points</p>
          <p className="mt-1 text-lg font-semibold text-white">{data.length}</p>
        </div>
      </div>
    </div>
  );
}

import { ReactNode } from 'react';

interface KPICardProps {
  title: string;
  value: number;
  unit: string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'stable';
  color: 'blue' | 'green' | 'yellow' | 'purple';
}

const colorClasses = {
  blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
  green: 'from-emerald-500/20 to-green-500/20 border-emerald-500/30',
  yellow: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30',
  purple: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
};

const iconColorClasses = {
  blue: 'text-blue-400',
  green: 'text-emerald-400',
  yellow: 'text-yellow-400',
  purple: 'text-purple-400',
};

export function KPICard({ title, value, unit, icon, trend, color }: KPICardProps) {
  return (
    <div className={`relative overflow-hidden rounded-xl border bg-gradient-to-br ${colorClasses[color]} p-6 backdrop-blur-sm transition-all hover:shadow-lg hover:shadow-${color}-500/10`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{value.toLocaleString()}</span>
            <span className="text-lg text-gray-400">{unit}</span>
          </div>
          {trend && (
            <div className="mt-2 flex items-center gap-1">
              {trend === 'up' && (
                <>
                  <svg className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span className="text-xs text-green-400">Trending up</span>
                </>
              )}
              {trend === 'down' && (
                <>
                  <svg className="h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                  <span className="text-xs text-red-400">Trending down</span>
                </>
              )}
              {trend === 'stable' && (
                <span className="text-xs text-gray-400">Stable</span>
              )}
            </div>
          )}
        </div>
        <div className={`rounded-lg bg-gray-900/50 p-3 ${iconColorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

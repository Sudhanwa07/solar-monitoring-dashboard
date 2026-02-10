import { SolarPlant } from '../types/solar';

interface SidebarProps {
  plants: SolarPlant[];
  selectedPlantId: string;
  onSelectPlant: (plantId: string) => void;
}

export function Sidebar({ plants, selectedPlantId, onSelectPlant }: SidebarProps) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-800 bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-6 backdrop-blur-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-white">Solar Plants</h2>
        <p className="mt-1 text-sm text-gray-400">Select a site to monitor</p>
      </div>
      
      <div className="flex-1 space-y-3 overflow-y-auto">
        {plants.map((plant) => (
          <button
            key={plant.id}
            onClick={() => onSelectPlant(plant.id)}
            className={`w-full rounded-lg border p-4 text-left transition-all ${
              selectedPlantId === plant.id
                ? 'border-cyan-500 bg-cyan-500/10 shadow-lg shadow-cyan-500/20'
                : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 hover:bg-gray-800'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-white">{plant.name}</h3>
                <p className="mt-1 text-xs text-gray-400">{plant.location}</p>
                <p className="mt-2 text-sm text-gray-300">{plant.capacity} kW</p>
              </div>
              <div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                    plant.status === 'online'
                      ? 'bg-green-500/20 text-green-400'
                      : plant.status === 'maintenance'
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  <span className={`mr-1 h-2 w-2 rounded-full ${
                    plant.status === 'online'
                      ? 'bg-green-400'
                      : plant.status === 'maintenance'
                      ? 'bg-yellow-400'
                      : 'bg-red-400'
                  }`}></span>
                  {plant.status}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-6 rounded-lg border border-gray-700 bg-gray-800/50 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-cyan-500/20 p-2">
            <svg className="h-5 w-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-gray-400">Total Fleet Capacity</p>
            <p className="text-lg font-bold text-white">
              {plants.reduce((sum, p) => sum + p.capacity, 0).toLocaleString()} kW
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { FleetMap } from './components/FleetMap';
import { VehicleList } from './components/VehicleList';
import { useVehiclesPolling } from './hooks/useVehiclesPolling';

export function App() {
  const { vehicles, secondsAgo, lastUpdatedAt, error, isLoading, deleteVehicle } =
    useVehiclesPolling();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white px-6 py-4 shadow-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">GPS Fleet Monitor</h1>
            <p className="text-sm text-slate-500">Panel de monitoreo y telemetría en tiempo real</p>
          </div>

          <div className="text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
            {lastUpdatedAt
              ? `Última actualización: hace ${secondsAgo} ${secondsAgo === 1 ? 'segundo' : 'segundos'}`
              : 'Conectando...'}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            Error de conexión: {error}
          </div>
        )}

        {isLoading ? (
          <p className="text-slate-500">Cargando flota...</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="lg:col-span-1">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
                Vehículos ({vehicles.length})
              </h2>
              <VehicleList
                vehicles={vehicles}
                selectedVehicleId={selectedVehicleId}
                onSelectVehicle={setSelectedVehicleId}
                onDeleteVehicle={deleteVehicle}
              />
            </section>

            <section className="lg:col-span-2">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
                Ubicación en vivo
              </h2>
              <FleetMap vehicles={vehicles} selectedVehicleId={selectedVehicleId} />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
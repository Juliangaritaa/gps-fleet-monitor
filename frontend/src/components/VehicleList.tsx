import type { Vehicle, VehicleStatus } from '../types/vehicle';

interface VehicleListProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string) => void;
  onDeleteVehicle: (id: string) => void;
}

function getStatusBadgeClasses(status: VehicleStatus): string {
  switch (status) {
    case 'En movimiento':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Detenido':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Sin señal':
      return 'bg-rose-100 text-rose-800 border-rose-200';
  }
}

function getDotClasses(status: VehicleStatus): string {
  switch (status) {
    case 'En movimiento':
      return 'bg-emerald-500';
    case 'Detenido':
      return 'bg-amber-500';
    case 'Sin señal':
      return 'bg-rose-500';
  }
}

export function VehicleList({
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onDeleteVehicle,
}: VehicleListProps) {
  if (vehicles.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No hay vehículos registrados aún. Inicia el simulador para ver telemetría en tiempo real.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {vehicles.map((vehicle) => {
        const isSelected = vehicle.vehicle_id === selectedVehicleId;
        const formattedTime = new Date(vehicle.last_seen).toLocaleTimeString();

        return (
          <div
            key={vehicle.vehicle_id}
            onClick={() => onSelectVehicle(vehicle.vehicle_id)}
            className={`cursor-pointer rounded-xl border bg-white p-4 transition shadow-sm hover:border-slate-400 ${
              isSelected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`h-3 w-3 rounded-full ${getDotClasses(vehicle.status)}`} />
                <h3 className="font-semibold text-slate-900">{vehicle.vehicle_id}</h3>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClasses(
                  vehicle.status,
                )}`}
              >
                {vehicle.status}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Última transmisión: {formattedTime}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteVehicle(vehicle.vehicle_id);
                }}
                className="text-rose-600 hover:text-rose-800 font-medium"
              >
                Eliminar
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
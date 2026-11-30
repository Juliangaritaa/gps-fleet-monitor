import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Vehicle, VehicleStatus } from '../types/vehicle';

interface FleetMapProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
}

const BOGOTA_CENTER: [number, number] = [4.6584, -74.0835];

function getStatusColor(status: VehicleStatus): string {
  switch (status) {
    case 'En movimiento':
      return '#16a34a'; 
    case 'Detenido':
      return '#d97706'; 
    case 'Sin señal':
      return '#dc2626'; 
  }
}

export function FleetMap({ vehicles, selectedVehicleId }: FleetMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef>(new Map());

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView(BOGOTA_CENTER, 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const currentIds = new Set(vehicles.map((v) => v.vehicle_id));

    // Eliminar marcadores de vehículos que ya no existen
    for (const [id, marker] of markersRef.current.entries()) {
      if (!currentIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    }

    vehicles.forEach((vehicle) => {
      const position: [number, number] = [vehicle.last_lat, vehicle.last_lng];
      const color = getStatusColor(vehicle.status);
      const popupHtml = `
        <div style="font-family: sans-serif; min-width: 120px;">
          <strong>${vehicle.vehicle_id}</strong><br/>
          <span>Estado: <b>${vehicle.status}</b></span>
        </div>
      `;

      const existingMarker = markersRef.current.get(vehicle.vehicle_id);

      if (existingMarker) {
        existingMarker.setLatLng(position);
        existingMarker.setStyle({ color, fillColor: color });
        existingMarker.setPopupContent(popupHtml);
      } else {
        const marker = L.circleMarker(position, {
          radius: 10,
          color,
          fillColor: color,
          fillOpacity: 0.85,
          weight: 2,
        })
          .bindPopup(popupHtml)
          .addTo(map);

        markersRef.current.set(vehicle.vehicle_id, marker);
      }
    });
  }, [vehicles]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedVehicleId) return;

    const marker = markersRef.current.get(selectedVehicleId);
    if (marker) {
      map.setView(marker.getLatLng(), 14);
      marker.openPopup();
    }
  }, [selectedVehicleId]);

  return (
    <div
      ref={mapContainerRef}
      className="h-[480px] w-full rounded-xl border border-slate-200 shadow-sm z-0"
    />
  );
}
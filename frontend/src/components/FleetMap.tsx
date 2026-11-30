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
      return '#16a34a'; // verde
    case 'Detenido':
      return '#d97706'; // ámbar
    case 'Sin señal':
      return '#dc2626'; // rojo
  }
}

export function FleetMap({ vehicles, selectedVehicleId }: FleetMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // 1. Inicializar el mapa y la capa de marcadores una sola vez
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView(BOGOTA_CENTER, 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // 2. Actualizar los marcadores cada vez que cambian los vehículos o la selección
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    vehicles.forEach((vehicle) => {
      const position: [number, number] = [vehicle.last_lat, vehicle.last_lng];
      const color = getStatusColor(vehicle.status);
      const popupHtml = `
        <div style="font-family: sans-serif; min-width: 120px;">
          <strong>${vehicle.vehicle_id}</strong><br/>
          <span>Estado: <b>${vehicle.status}</b></span>
        </div>
      `;

      const marker = L.circleMarker(position, {
        radius: 10,
        color,
        fillColor: color,
        fillOpacity: 0.85,
        weight: 2,
      })
        .bindPopup(popupHtml)
        .addTo(markersLayer);

      if (vehicle.vehicle_id === selectedVehicleId) {
        map.setView(position, 14);
        marker.openPopup();
      }
    });
  }, [vehicles, selectedVehicleId]);

  return (
    <div
      ref={mapContainerRef}
      className="h-[480px] w-full rounded-xl border border-slate-200 shadow-sm z-0"
    />
  );
}
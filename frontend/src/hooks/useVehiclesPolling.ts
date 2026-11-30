import { useCallback, useEffect, useState } from "react";
import type { Vehicle } from "../types/vehicle";

const API_BASE_URL = "http://localhost:8000";
const POLLING_INTERVAL_MS = 5000;

export function useVehiclesPolling() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);
  const [secondsAgo, setSecondsAgo] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchVehicles = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/vehicles`);
      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`);
      }
      const data: Vehicle[] = await response.json();
      setVehicles(data);
      setLastUpdatedAt(new Date());
      setSecondsAgo(0);
      setError(null);
    } catch (err) {
      setError((err as Error).message || "No se pudo conectar con el servidor");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteVehicle = async (id: string) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/vehicles/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        throw new Error("No se pudo eliminar el vehículo");
      }
      setVehicles((prev) => prev.filter((v) => v.vehicle_id !== id));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  // Polling cada 5 segundos
  useEffect(() => {
    fetchVehicles();
    const interval = setInterval(fetchVehicles, POLLING_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchVehicles]);

  // Contador cada 1 segundo para mostrar "hace X segundos"
  useEffect(() => {
    if (!lastUpdatedAt) return;
    const timer = setInterval(() => {
      const diff = Math.floor((Date.now() - lastUpdatedAt.getTime()) / 1000);
      setSecondsAgo(diff);
    }, 1000);
    return () => clearInterval(timer);
  }, [lastUpdatedAt]);

  return {
    vehicles,
    secondsAgo,
    lastUpdatedAt,
    error,
    isLoading,
    deleteVehicle,
  };
}

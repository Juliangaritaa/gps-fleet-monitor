const API_URL = 'http://localhost:8000/gps';

interface SimulatedVehicle {
  id: string;
  lat: number;
  lng: number;
  isParked: boolean;
  parkedUntilMs: number;
}

const vehicles: SimulatedVehicle[] = [
  {
    id: 'VH-001',
    lat: 4.6584,
    lng: -74.0935,
    isParked: false,
    parkedUntilMs: 0,
  },
  {
    id: 'VH-002',
    lat: 4.6767,
    lng: -74.0483,
    isParked: false,
    parkedUntilMs: 0,
  },
  {
    id: 'VH-003',
    lat: 4.6667,
    lng: -74.0473,
    isParked: false,
    parkedUntilMs: 0,
  },
  {
    id: 'VH-004',
    lat: 4.6351,
    lng: -74.0703,
    // Inicia parqueado por 75 segundos para demostrar la transición a estado "Detenido"
    isParked: true,
    parkedUntilMs: Date.now() + 75_000,
  },
];

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function updateVehiclePosition(vehicle: SimulatedVehicle): void {
  const now = Date.now();

  if (vehicle.isParked) {
    if (now >= vehicle.parkedUntilMs) {
      vehicle.isParked = false;
      console.log(`[${vehicle.id}] Reanudando marcha después de estar detenido.`);
    } else {
      return;
    }
  }

  // Pequeño desplazamiento realista (~50 a 150 metros)
  const deltaLat = randomBetween(-0.0012, 0.0012);
  const deltaLng = randomBetween(-0.0012, 0.0012);

  vehicle.lat = Number((vehicle.lat + deltaLat).toFixed(6));
  vehicle.lng = Number((vehicle.lng + deltaLng).toFixed(6));
}

function buildInvalidPayload(vehicleId: string): Record<string, unknown> {
  const errorCases: Record<string, unknown>[] = [
    // Caso 1: Latitud fuera de rango (-90 a 90)
    { vehicle_id: vehicleId, lat: 145.5, lng: -74.07, timestamp: new Date().toISOString() },
    // Caso 2: Campo lng faltante
    { vehicle_id: vehicleId, lat: 4.65, timestamp: new Date().toISOString() },
    // Caso 3: ID vacío
    { vehicle_id: '', lat: 4.65, lng: -74.07, timestamp: new Date().toISOString() },
    // Caso 4: Timestamp con formato inválido
    { vehicle_id: vehicleId, lat: 4.65, lng: -74.07, timestamp: 'fecha-invalida' },
  ];

  const randomIndex = Math.floor(Math.random() * errorCases.length);
  return errorCases[randomIndex];
}

async function sendTelemetry(vehicle: SimulatedVehicle): Promise<void> {
  const shouldInjectError = Math.random() < 0.1; // ~10% de solicitudes inválidas

  const payload = shouldInjectError
    ? buildInvalidPayload(vehicle.id)
    : {
      vehicle_id: vehicle.id,
      lat: vehicle.lat,
      lng: vehicle.lng,
      timestamp: new Date().toISOString(),
    };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (response.ok) {
      console.log(
        `[OK ${response.status}] ${vehicle.id} -> (${vehicle.lat}, ${vehicle.lng}) | Estado: ${data.status}`,
      );
    } else {
      console.warn(
        `[ERROR INYECTADO ${response.status}] ${vehicle.id} -> Rechazado por API: ${data.error}`,
      );
    }
  } catch (error) {
    console.error(`[RED] Error conectando con ${API_URL}:`, (error as Error).message);
  }
}

async function runVehicleLoop(vehicle: SimulatedVehicle): Promise<void> {
  while (true) {
    updateVehiclePosition(vehicle);
    await sendTelemetry(vehicle);

    // Espera entre 3 y 5 segundos antes de la siguiente transmisión
    const delayMs = Math.floor(randomBetween(3000, 5000));
    await sleep(delayMs);
  }
}

console.log(`Iniciando simulador GPS para ${vehicles.length} vehículos hacia ${API_URL}...`);
await Promise.all(vehicles.map((vehicle) => runVehicleLoop(vehicle)));
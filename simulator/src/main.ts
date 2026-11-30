const API_URL = 'http://localhost:8000/gps';

const fleet = [
  { id: 'VH-001', lat: 4.6584, lng: -74.0935, behavior: 'MOVING' },
  { id: 'VH-002', lat: 4.6583, lng: -74.0835, behavior: 'MOVING' },
  { id: 'VH-003', lat: 4.6767, lng: -74.0483, behavior: 'STOPPED' },
  { id: 'VH-004', lat: 4.6351, lng: -74.0703, behavior: 'SIGNAL_LOSS' },
];

let tick = 0;

async function sendGps(payload: Record<string, unknown>) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok) {
      console.log(`[OK ${res.status}] ${payload.vehicle_id} -> Estado: ${data.status}`);
    } else {
      console.warn(`[400 ESPERADO] Rechazado: ${data.error}`);
    }
  } catch (err) {
    console.error('Error de conexión con el backend:', (err as Error).message);
  }
}

console.log('Simulador GPS iniciado (enviando cada 4 segundos)...');

setInterval(async () => {
  tick++;

  for (const vehicle of fleet) {
    if (vehicle.behavior === 'SIGNAL_LOSS' && tick > 3) {
      continue;
    }

    if (vehicle.behavior === 'MOVING') {
      vehicle.lat = Number((vehicle.lat + (Math.random() - 0.5) * 0.002).toFixed(6));
      vehicle.lng = Number((vehicle.lng + (Math.random() - 0.5) * 0.002).toFixed(6));
    }

    const isInvalid = Math.random() < 0.1;
    const payload = isInvalid
      ? { vehicle_id: vehicle.id, lat: 999, lng: -74.07, timestamp: new Date().toISOString() }
      : {
        vehicle_id: vehicle.id,
        lat: vehicle.lat,
        lng: vehicle.lng,
        timestamp: new Date().toISOString(),
      };

    await sendGps(payload);
  }
}, 4000);
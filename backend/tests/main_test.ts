import { assertEquals } from 'jsr:@std/assert';
import { createApp } from '../../src/app.ts';

Deno.test('API Endpoints - flujo completo POST /gps, GET /vehicles, GET /vehicles/:id, DELETE /vehicles/:id', async () => {
  const app = createApp();

  // 1. GET /vehicles inicialmente vacío -> 200 []
  const initialGet = await app.request('/vehicles');
  assertEquals(initialGet.status, 200);
  assertEquals(await initialGet.json(), []);

  // 2. POST /gps válido -> 201
  const postRes = await app.request('/gps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vehicle_id: 'VH-001',
      lat: 4.7110,
      lng: -74.0721,
      timestamp: new Date().toISOString(),
    }),
  });
  assertEquals(postRes.status, 201);
  const created = await postRes.json();
  assertEquals(created.vehicle_id, 'VH-001');
  assertEquals(created.status, 'En movimiento');

  // 3. GET /vehicles/:id existente -> 200
  const getOneRes = await app.request('/vehicles/VH-001');
  assertEquals(getOneRes.status, 200);

  // 4. DELETE /vehicles/:id -> 200 y luego GET -> 404
  const delRes = await app.request('/vehicles/VH-001', { method: 'DELETE' });
  assertEquals(delRes.status, 200);

  const getDeletedRes = await app.request('/vehicles/VH-001');
  assertEquals(getDeletedRes.status, 404);
});

Deno.test('API Endpoints - POST /gps debe retornar 400 ante datos inválidos o faltantes', async () => {
  const app = createApp();

  // Falta campo lng
  const missingFieldRes = await app.request('/gps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vehicle_id: 'VH-001',
      lat: 4.7110,
      timestamp: '2026-11-29T10:00:00Z',
    }),
  });
  assertEquals(missingFieldRes.status, 400);

  // Latitud fuera de rango
  const invalidLatRes = await app.request('/gps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vehicle_id: 'VH-001',
      lat: 120,
      lng: -74.0721,
      timestamp: '2026-11-29T10:00:00Z',
    }),
  });
  assertEquals(invalidLatRes.status, 400);
});
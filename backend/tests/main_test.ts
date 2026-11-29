import { assertEquals, assertRejects } from 'jsr:@std/assert';
import { VehicleTelemetryService } from '../src/application/services/vehicle-telemetry-service.ts';
import { InMemoryVehicleRepository } from '../src/infrastructure/persistence/in-memory-vehicle-repository.ts';
import { NotFoundError, ValidationError } from '../src/shared/errors/app-errors.ts';

Deno.test('VehicleTelemetryService - debe registrar y actualizar un vehículo correctamente', async () => {
  const repo = new InMemoryVehicleRepository();
  const service = new VehicleTelemetryService(repo);

  await service.recordGpsData({
    vehicle_id: 'VH-001',
    lat: 4.7110,
    lng: -74.0721,
    timestamp: '2026-11-29T10:00:00Z',
  });

  const list = await service.getAllVehicles(new Date('2026-11-29T10:00:10Z'));
  assertEquals(list.length, 1);
  assertEquals(list[0], {
    vehicle_id: 'VH-001',
    last_lat: 4.7110,
    last_lng: -74.0721,
    last_seen: '2026-11-29T10:00:00.000Z',
    status: 'En movimiento',
  });
});

Deno.test('VehicleTelemetryService - debe lanzar ValidationError si el timestamp no es ISO 8601', async () => {
  const service = new VehicleTelemetryService(new InMemoryVehicleRepository());

  await assertRejects(
    () =>
      service.recordGpsData({
        vehicle_id: 'VH-001',
        lat: 4.7110,
        lng: -74.0721,
        timestamp: '29/11/2026 10:00',
      }),
    ValidationError,
  );
});

Deno.test('VehicleTelemetryService - debe lanzar NotFoundError al consultar o eliminar un ID inexistente', async () => {
  const service = new VehicleTelemetryService(new InMemoryVehicleRepository());

  await assertRejects(() => service.getVehicleById('VH-999'), NotFoundError);
  await assertRejects(() => service.deleteVehicle('VH-999'), NotFoundError);
});
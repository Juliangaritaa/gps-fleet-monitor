import { assertEquals, assertThrows } from 'jsr:@std/assert';
import { Vehicle } from '../src/domain/entities/vehicle.ts';
import { GpsCoordinate } from '../src/domain/value-objects/gps-coordinate.ts';

Deno.test('Vehicle - debe iniciar "En movimiento" al registrarse por primera vez', () => {
  const start = new Date('2026-11-29T10:00:00Z');
  const vehicle = new Vehicle('VH-001', new GpsCoordinate(4.7110, -74.0721), start);

  const checkTime = new Date('2026-11-29T10:00:10Z');
  assertEquals(vehicle.getStatus(checkTime), 'En movimiento');
});

Deno.test('Vehicle - debe cambiar a "Detenido" si mantiene la misma coordenada por más de 1 minuto', () => {
  const t0 = new Date('2026-11-29T10:00:00Z');
  const coord = new GpsCoordinate(4.7110, -74.0721);
  const vehicle = new Vehicle('VH-001', coord, t0);

  // Sigue enviando la misma coordenada a los 40 segundos
  vehicle.updateLocation(new GpsCoordinate(4.7110, -74.0721), new Date('2026-11-29T10:00:40Z'));

  // A los 61 segundos desde t0, aunque reportó hace 21s, lleva más de 1 min en el mismo sitio
  const t61 = new Date('2026-11-29T10:01:01Z');
  assertEquals(vehicle.getStatus(t61), 'Detenido');
});

Deno.test('Vehicle - debe volver a "En movimiento" cuando recibe una coordenada distinta', () => {
  const t0 = new Date('2026-11-29T10:00:00Z');
  const vehicle = new Vehicle('VH-001', new GpsCoordinate(4.7110, -74.0721), t0);

  // A los 70s está detenido
  assertEquals(vehicle.getStatus(new Date('2026-11-29T10:01:10Z')), 'Detenido');

  // A los 75s se mueve a otra coordenada
  const t75 = new Date('2026-11-29T10:01:15Z');
  vehicle.updateLocation(new GpsCoordinate(4.7125, -74.0730), t75);

  assertEquals(vehicle.getStatus(new Date('2026-11-29T10:01:20Z')), 'En movimiento');
});

Deno.test('Vehicle - debe cambiar a "Sin señal" si no recibe datos por más de 2 minutos', () => {
  const t0 = new Date('2026-11-29T10:00:00Z');
  const vehicle = new Vehicle('VH-001', new GpsCoordinate(4.7110, -74.0721), t0);

  // A los 2 minutos y 1 segundo sin reportes
  const t121 = new Date('2026-11-29T10:02:01Z');
  assertEquals(vehicle.getStatus(t121), 'Sin señal');
});

Deno.test('Vehicle - debe rechazar un ID vacío', () => {
  assertThrows(
    () => new Vehicle('   ', new GpsCoordinate(4.7110, -74.0721), new Date()),
    Error,
    'Vehicle ID cannot be empty',
  );
});
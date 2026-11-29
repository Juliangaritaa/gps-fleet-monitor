import { Hono } from '@hono/hono';
import { VehicleController } from '../controllers/vehicle-controller.ts';

export function createVehicleRoutes(controller: VehicleController): Hono {
  const router = new Hono();

  router.post('/gps', controller.recordGps);
  router.get('/vehicles', controller.getAllVehicles);
  router.get('/vehicles/:id', controller.getVehicleById);
  router.delete('/vehicles/:id', controller.deleteVehicle);

  return router;
}
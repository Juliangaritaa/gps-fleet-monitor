import { Hono } from '@hono/hono';
import { cors } from '@hono/hono/cors';
import { VehicleTelemetryService } from './application/services/vehicle-telemetry-service.ts';
import { InMemoryVehicleRepository } from './infrastructure/persistence/in-memory-vehicle-repository.ts';
import { VehicleController } from './presentation/controllers/vehicle-controller.ts';
import { createVehicleRoutes } from './presentation/routes/vehicle-routes.ts';
import { NotFoundError, ValidationError } from './shared/errors/app-errors.ts';

export function createApp(): Hono {
  const app = new Hono();

  app.use('*', cors());

 
  const vehicleRepository = new InMemoryVehicleRepository();
  const telemetryService = new VehicleTelemetryService(vehicleRepository);
  const vehicleController = new VehicleController(telemetryService);

  app.route('/', createVehicleRoutes(vehicleController));

  app.onError((err, c) => {
    if (err instanceof ValidationError) {
      return c.json({ error: err.message }, 400);
    }

    if (err instanceof NotFoundError) {
      return c.json({ error: err.message }, 404);
    }

    console.error('Unhandled error:', err);
    return c.json({ error: 'Internal server error' }, 500);
  });

  return app;
}
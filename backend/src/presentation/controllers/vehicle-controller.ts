import { Context } from '@hono/hono';
import { RecordGpsInput, VehicleTelemetryService } from '../../application/services/vehicle-telemetry-service.ts';
import { ValidationError } from '../../shared/errors/app-errors.ts';

export class VehicleController {
  constructor(private readonly telemetryService: VehicleTelemetryService) {}

  recordGps = async (c: Context) => {
    let body: unknown;

    try {
      body = await c.req.json();
    } catch {
      throw new ValidationError('Request body must be valid JSON');
    }

    const input = this.validateGpsPayload(body);
    const vehicle = await this.telemetryService.recordGpsData(input);

    return c.json(vehicle, 201);
  };

  

}
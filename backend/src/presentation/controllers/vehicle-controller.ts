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

    getAllVehicles = async (c: Context) => {
    const vehicles = await this.telemetryService.getAllVehicles();
    return c.json(vehicles, 200);
  };

  getVehicleById = async (c: Context) => {
    const id = c.req.param('id');
    const vehicle = await this.telemetryService.getVehicleById(id);
    return c.json(vehicle, 200);
  };

  deleteVehicle = async (c: Context) => {
    const id = c.req.param('id');
    await this.telemetryService.deleteVehicle(id);
    return c.json({ message: `Vehicle '${id}' deleted successfully` }, 200);
  };

  

}
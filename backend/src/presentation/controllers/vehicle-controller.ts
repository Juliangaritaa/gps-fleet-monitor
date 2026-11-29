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
    if (!id) {
      throw new ValidationError('Field "id" is required');
    }
    const vehicle = await this.telemetryService.getVehicleById(id);
    return c.json(vehicle, 200);
  };

  deleteVehicle = async (c: Context) => {
    const id = c.req.param('id');
    if (!id) {
      throw new ValidationError('Field "id" is required');
    }
    await this.telemetryService.deleteVehicle(id);
    return c.json({ message: `Vehicle '${id}' deleted successfully` }, 200);
  };

  private validateGpsPayload(body: unknown): RecordGpsInput {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new ValidationError('Payload must be a JSON object');
    }

    const payload = body as Record<string, unknown>;

    if (typeof payload.vehicle_id !== 'string' || payload.vehicle_id.trim().length === 0) {
      throw new ValidationError('Field "vehicle_id" is required and must be a non-empty string');
    }

    if (typeof payload.lat !== 'number' || !Number.isFinite(payload.lat)) {
      throw new ValidationError('Field "lat" is required and must be a valid number');
    }

    if (typeof payload.lng !== 'number' || !Number.isFinite(payload.lng)) {
      throw new ValidationError('Field "lng" is required and must be a valid number');
    }

    if (typeof payload.timestamp !== 'string' || payload.timestamp.trim().length === 0) {
      throw new ValidationError('Field "timestamp" is required and must be an ISO 8601 string');
    }

    return {
      vehicle_id: payload.vehicle_id,
      lat: payload.lat,
      lng: payload.lng,
      timestamp: payload.timestamp,
    };
  }
}
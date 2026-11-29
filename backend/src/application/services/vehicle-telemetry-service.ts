import { Vehicle, VehicleStatus } from '../../domain/entities/vehicle.ts';
import { VehicleRepository } from '../../domain/repositories/vehicle-repository.ts';
import { GpsCoordinate } from '../../domain/value-objects/gps-coordinate.ts';
import { NotFoundError, ValidationError } from '../../shared/errors/app-errors.ts';

export interface RecordGpsInput {
  vehicle_id: string;
  lat: number;
  lng: number;
  timestamp: string;
}

export interface VehicleTelemetryDTO {
  vehicle_id: string;
  last_lat: number;
  last_lng: number;
  last_seen: string;
  status: VehicleStatus;
}

export class VehicleTelemetryService {
  constructor(private readonly vehicleRepository: VehicleRepository) {}

  async recordGpsData(input: RecordGpsInput): Promise<VehicleTelemetryDTO> {
    const parsedDate = this.parseIsoTimestamp(input.timestamp);
    const coordinate = this.createCoordinate(input.lat, input.lng);

    let vehicle = await this.vehicleRepository.findById(input.vehicle_id.trim());

    if (vehicle) {
      vehicle.updateLocation(coordinate, parsedDate);
    } else {
      vehicle = this.createVehicle(input.vehicle_id, coordinate, parsedDate);
    }

    await this.vehicleRepository.save(vehicle);
    return this.toDTO(vehicle);
  }

  async getAllVehicles(now: Date = new Date()): Promise<VehicleTelemetryDTO[]> {
    const vehicles = await this.vehicleRepository.findAll();
    return vehicles.map((vehicle) => this.toDTO(vehicle, now));
  }

  async getVehicleById(id: string, now: Date = new Date()): Promise<VehicleTelemetryDTO> {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundError(`Vehicle with ID '${id}' not found`);
    }
    return this.toDTO(vehicle, now);
  }

  async deleteVehicle(id: string): Promise<void> {
    const deleted = await this.vehicleRepository.deleteById(id);
    if (!deleted) {
      throw new NotFoundError(`Vehicle with ID '${id}' not found`);
    }
  }

  private parseIsoTimestamp(timestamp: string): Date {
    // Validación estricta de formato ISO 8601
    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
    if (typeof timestamp !== 'string' || !isoRegex.test(timestamp)) {
      throw new ValidationError('timestamp must be a valid ISO 8601 string');
    }

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
      throw new ValidationError('timestamp is not a valid date');
    }

    return date;
  }

  private createCoordinate(lat: number, lng: number): GpsCoordinate {
    try {
      return new GpsCoordinate(lat, lng);
    } catch (error) {
      throw new ValidationError((error as Error).message);
    }
  }

  private createVehicle(id: string, coordinate: GpsCoordinate, timestamp: Date): Vehicle {
    try {
      return new Vehicle(id, coordinate, timestamp);
    } catch (error) {
      throw new ValidationError((error as Error).message);
    }
  }

  private toDTO(vehicle: Vehicle, now: Date = new Date()): VehicleTelemetryDTO {
    return {
      vehicle_id: vehicle.getId(),
      last_lat: vehicle.getCurrentCoordinate().getLatitude(),
      last_lng: vehicle.getCurrentCoordinate().getLongitude(),
      last_seen: vehicle.getLastTimestamp().toISOString(),
      status: vehicle.getStatus(now),
    };
  }
}
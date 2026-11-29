import { Vehicle } from '../entities/vehicle.ts';

export interface VehicleRepository {
    save(vehicle: Vehicle): Promise<void>;
    findById(id: string): Promise<Vehicle | null>;
    findAll(): Promise<Vehicle[]>;
    deleteById(id: string): Promise<boolean>;
}
import { Vehicle } from '../../domain/entities/vehicle.ts';
import { VehicleRepository } from '../../domain/repositories/vehicle-repository.ts';

export class InMemoryVehicleRepository implements VehicleRepository {
    private readonly vehicles = new Map<string, Vehicle>();

    save(vehicle: Vehicle): Promise<void> {
        this.vehicles.set(vehicle.getId(), vehicle);
        return Promise.resolve();
    }

    findById(id: string): Promise<Vehicle | null> {
        return Promise.resolve(this.vehicles.get(id) ?? null);
    }

    findAll(): Promise<Vehicle[]> {
        return Promise.resolve(Array.from(this.vehicles.values()));
    }

    deleteById(id: string): Promise<boolean> {
        return Promise.resolve(this.vehicles.delete(id))
    }
}
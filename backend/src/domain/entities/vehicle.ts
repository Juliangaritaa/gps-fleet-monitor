import { GpsCoordinate } from '../value-objects/gps-coordinate.ts';

export type VehicleStatus = 'En movimiento' | 'Detenido' | 'Sin señal';

const ONE_MINUTE_MS = 60 * 1000;
const TWO_MINUTES_MS = 2 * 60 * 1000;

export class Vehicle {
  private readonly id: string;
  private currentCoordinate: GpsCoordinate;
  private lastTimestamp: Date;
  private lastMovedAt: Date;

  constructor(id: string, initialCoordinate: GpsCoordinate, initialTimestamp: Date) {
    if (!id || id.trim().length === 0) {
      throw new Error('Vehicle ID cannot be empty');
    }

    if (Number.isNaN(initialTimestamp.getTime())) {
      throw new Error('Invalid initial timestamp');
    }

    this.id = id.trim();
    this.currentCoordinate = initialCoordinate;
    this.lastTimestamp = new Date(initialTimestamp.getTime());
    this.lastMovedAt = new Date(initialTimestamp.getTime());
  }

  updateLocation(newCoordinate: GpsCoordinate, timestamp: Date): void {
    if (Number.isNaN(timestamp.getTime())) {
      throw new Error('Invalid timestamp');
    }

    if (timestamp.getTime() < this.lastTimestamp.getTime()) {
      return;
    }

    const hasMoved = !this.currentCoordinate.equals(newCoordinate);

    if (hasMoved) {
      this.currentCoordinate = newCoordinate;
      this.lastMovedAt = new Date(timestamp.getTime());
    }

    this.lastTimestamp = new Date(timestamp.getTime());
  }

  getStatus(now: Date = new Date()): VehicleStatus {
    const nowMs = now.getTime();
    const timeSinceLastSignal = nowMs - this.lastTimestamp.getTime();

    if (timeSinceLastSignal > TWO_MINUTES_MS) {
      return 'Sin señal';
    }

    const timeSinceLastMove = nowMs - this.lastMovedAt.getTime();

    if (timeSinceLastMove > ONE_MINUTE_MS) {
      return 'Detenido';
    }

    return 'En movimiento';
  }

  getId(): string {
    return this.id;
  }

  getCurrentCoordinate(): GpsCoordinate {
    return this.currentCoordinate;
  }

  getLastTimestamp(): Date {
    return new Date(this.lastTimestamp.getTime());
  }
}
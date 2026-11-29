export class GpsCoordinate {
    private readonly latitude: number;
    private readonly longitude: number;

    constructor(latitude: number, longitude: number) {
        this.validate(latitude, longitude);

        this.latitude = latitude;
        this.longitude = longitude;
    }

    private validate (latitude: number, longitude: number): void {
        if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
            throw new Error('Latitude must be a number between -90 and 90');
        }

        if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
            throw new Error('Longitude must be a number between -180 and 180');
        }
    }
    
    getLatitude(): number {
        return this.latitude;
    }

    getLongitude(): number {
        return this.longitude;
    }

    equals(other: GpsCoordinate): boolean {
        return (
            this.latitude === other.latitude &&
            this.longitude === other.longitude
        );
    }
}
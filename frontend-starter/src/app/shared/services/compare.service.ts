import { Injectable, signal } from '@angular/core';
import { Car } from '../models/car.model';

export const MAX_COMPARED = 3;

/** Cars selected for the side by side comparison (in memory only). */
@Injectable({ providedIn: 'root' })
export class CompareService {
  readonly cars = signal<Car[]>([]);

  has(id: string): boolean {
    return this.cars().some((car) => car.id === id);
  }

  /** `true` when one more car can still be added. */
  canAdd(id: string): boolean {
    return this.has(id) || this.cars().length < MAX_COMPARED;
  }

  toggle(car: Car): void {
    if (this.has(car.id)) {
      this.cars.update((cars) => cars.filter((other) => other.id !== car.id));
    } else if (this.cars().length < MAX_COMPARED) {
      this.cars.update((cars) => [...cars, car]);
    }
  }

  clear(): void {
    this.cars.set([]);
  }
}

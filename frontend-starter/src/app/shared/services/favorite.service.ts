import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Car } from '../models/car.model';

/** « Mon garage » : the favourite cars, shared by every page. */
@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);

  readonly cars = signal<Car[]>([]);

  load(): void {
    this.http.get<Car[]>('/api/favorites').subscribe({
      next: (cars) => this.cars.set(cars),
      error: (error: unknown) => console.error('[FavoriteService] Garage indisponible', error),
    });
  }

  clear(): void {
    this.cars.set([]);
  }

  has(id: string): boolean {
    return this.cars().some((car) => car.id === id);
  }

  toggle(car: Car): void {
    const remove = this.has(car.id);
    const url = `/api/favorites/${car.id}`;
    const request = remove ? this.http.delete<void>(url) : this.http.put<void>(url, null);

    request.subscribe({
      next: () =>
        this.cars.update((cars) => {
          const others = cars.filter((other) => other.id !== car.id);
          return remove ? others : [...others, car];
        }),
      error: (error: unknown) => {
        console.error('[FavoriteService] Modification impossible', error);
        this.snackBar.open('Impossible de modifier le garage.', 'OK', { duration: 5000, panelClass: 'snack-error' });
      },
    });
  }
}

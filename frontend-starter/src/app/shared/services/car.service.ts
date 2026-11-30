import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Car, CarFilters } from '../models/car.model';
import { Page } from '../models/page.model';

export const PAGE_SIZE = 12;

/** All car related HTTP calls. */
@Injectable({ providedIn: 'root' })
export class CarService {
  private readonly http = inject(HttpClient);

  list(filters: Partial<CarFilters>, page: number) {
    let params = new HttpParams().set('page', page).set('limit', PAGE_SIZE);
    for (const [key, value] of Object.entries(filters)) {
      // Un champ numérique vidé vaut null : il ne doit pas partir dans l'URL.
      if (value !== null && value !== undefined && value !== '') params = params.set(key, value);
    }
    return this.http.get<Page<Car>>('/api/cars', { params });
  }

  facets() {
    return this.http.get<{ brands: string[]; countries: string[] }>('/api/cars/facets');
  }

  mine() {
    return this.http.get<Car[]>('/api/cars/mine');
  }

  pending() {
    return this.http.get<Car[]>('/api/cars/pending');
  }

  get(id: string) {
    return this.http.get<Car>(`/api/cars/${id}`);
  }

  create(body: FormData) {
    return this.http.post<Car>('/api/cars', body);
  }

  update(id: string, body: FormData) {
    return this.http.put<Car>(`/api/cars/${id}`, body);
  }

  setStatus(id: string, status: 'approved' | 'rejected', reason = '') {
    return this.http.patch<Car>(`/api/cars/${id}/status`, { status, reason });
  }

  delete(id: string) {
    return this.http.delete<void>(`/api/cars/${id}`);
  }
}

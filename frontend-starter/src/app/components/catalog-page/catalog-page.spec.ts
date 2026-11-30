import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Car } from '../../shared/models/car.model';
import { CatalogPageComponent, SEARCH_DEBOUNCE_MS } from './catalog-page';

const car = (id: string): Car => ({
  id, brand: 'Lancia', model: `Delta ${id}`, yearStart: 1993, country: 'Italie',
  category: 'rally', power: 215, drivetrain: 'AWD', status: 'approved',
});

describe('CatalogPageComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  const listRequests = () => http.match((request) => request.url === '/api/cars');

  function create() {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    http.expectOne('/api/cars/facets').flush({ brands: ['Lancia'], countries: ['Italie'] });
    return fixture.componentInstance;
  }

  const page = (items: Car[], number: number) => ({ items, page: number, limit: 12, total: 3, pages: 2 });

  it('ajoute la page suivante à la liste sans la remplacer', () => {
    const component = create();
    listRequests()[0].flush(page([car('1'), car('2')], 1));

    component.loadMore();
    const [next] = listRequests();
    expect(next.request.params.get('page')).toBe('2');
    next.flush(page([car('3')], 2));
    expect(component.cars().map((item) => item.id)).toEqual(['1', '2', '3']);

    // Dernière page atteinte : plus aucune requête.
    component.loadMore();
    expect(listRequests().length).toBe(0);
  });

  it('attend la fin de la saisie avant de chercher, et n’envoie que les filtres renseignés', () => {
    const component = create();
    listRequests()[0].flush(page([car('1')], 1));

    component.form.controls.q.setValue('im');
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
    component.form.controls.q.setValue('impreza');
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
    expect(listRequests().length).toBe(0);

    vi.advanceTimersByTime(1);
    const requests = listRequests();
    expect(requests.length).toBe(1);
    expect(requests[0].request.params.get('q')).toBe('impreza');
    expect(requests[0].request.params.has('category')).toBe(false);
    requests[0].flush(page([car('9')], 1));
    expect(component.cars().map((item) => item.id)).toEqual(['9']);
  });

  it('annule la requête précédente quand les critères changent', () => {
    const component = create();
    const [first] = listRequests();

    component.reload();
    expect(first.cancelled).toBe(true);
    listRequests().filter((request) => !request.cancelled)[0].flush(page([], 1));
  });

  it('affiche une erreur puis permet de réessayer', () => {
    const component = create();
    listRequests()[0].flush({ message: 'Base indisponible' }, { status: 500, statusText: 'Erreur' });
    expect(component.error()).toBe('Base indisponible');

    component.retry();
    listRequests()[0].flush(page([car('1')], 1));
    expect(component.error()).toBe('');
    expect(component.cars().length).toBe(1);
  });
});

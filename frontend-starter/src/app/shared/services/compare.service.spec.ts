import { describe, expect, it } from 'vitest';
import { Car } from '../models/car.model';
import { CompareService } from './compare.service';

const car = (id: string) => ({ id }) as Car;

describe('CompareService', () => {
  it('limite la comparaison à 3 voitures et permet d’en retirer une', () => {
    const service = new CompareService();
    ['a', 'b', 'c', 'd'].forEach((id) => service.toggle(car(id)));

    expect(service.cars().map((item) => item.id)).toEqual(['a', 'b', 'c']);
    expect(service.canAdd('d')).toBe(false);
    expect(service.canAdd('a')).toBe(true);

    service.toggle(car('b'));
    expect(service.cars().map((item) => item.id)).toEqual(['a', 'c']);
    expect(service.canAdd('d')).toBe(true);
  });
});

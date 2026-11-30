import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Car, DRIVETRAIN_LABELS } from '../../shared/models/car.model';
import { CompareService } from '../../shared/services/compare.service';

interface Row {
  label: string;
  value: (car: Car) => number | string | undefined;
  unit?: string;
  /** Which value wins; absent when the criterion has no winner. */
  best?: 'max' | 'min';
}

const ROWS: Row[] = [
  { label: 'Année', value: (car) => car.yearStart },
  { label: 'Pays', value: (car) => car.country },
  { label: 'Moteur', value: (car) => car.engine },
  { label: 'Cylindrée', value: (car) => car.displacement, unit: 'cm³' },
  { label: 'Puissance', value: (car) => car.power, unit: 'ch', best: 'max' },
  { label: 'Couple', value: (car) => car.torque, unit: 'Nm', best: 'max' },
  { label: 'Poids', value: (car) => car.weight, unit: 'kg', best: 'min' },
  { label: '0 à 100 km/h', value: (car) => car.zeroTo100, unit: 's', best: 'min' },
  { label: 'Vitesse max', value: (car) => car.topSpeed, unit: 'km/h', best: 'max' },
  { label: 'Transmission', value: (car) => DRIVETRAIN_LABELS[car.drivetrain] },
  { label: 'Boîte', value: (car) => car.gearbox },
  { label: 'Prix neuf (indicatif)', value: (car) => car.priceNew, unit: '€' },
  { label: 'Cote (indicative)', value: (car) => car.priceNow, unit: '€', best: 'min' },
];

/** Side by side table of up to three cars, highlighting the best figure of each line. */
@Component({
  imports: [RouterLink],
  templateUrl: './compare-page.html',
  styleUrl: './compare-page.css',
})
export class ComparePageComponent {
  readonly compare = inject(CompareService);

  readonly rows = computed(() => {
    const cars = this.compare.cars();
    return ROWS.map((row) => {
      const values = cars.map((car) => row.value(car));
      const numbers = values.filter((value) => typeof value === 'number');
      const winner = row.best && numbers.length > 1 ? Math[row.best](...numbers) : undefined;
      return {
        label: row.label,
        cells: values.map((value) => ({
          text: value === undefined ? '—' : `${typeof value === 'number' && row.unit ? value.toLocaleString('fr-FR') : value}${row.unit && value !== undefined ? ' ' + row.unit : ''}`,
          best: winner !== undefined && value === winner,
        })),
      };
    });
  });
}

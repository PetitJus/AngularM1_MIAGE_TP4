import { DecimalPipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { Car, CATEGORY_LABELS } from '../../shared/models/car.model';
import { CompareService } from '../../shared/services/compare.service';
import { FavoriteService } from '../../shared/services/favorite.service';

/** One car of a grid: photo, key figures, favourite and comparison toggles. */
@Component({
  selector: 'app-car-card',
  imports: [DecimalPipe],
  templateUrl: './car-card.html',
  styleUrl: './car-card.css',
})
export class CarCardComponent {
  readonly car = input.required<Car>();
  readonly open = output<void>();

  readonly favorites = inject(FavoriteService);
  readonly compare = inject(CompareService);
  readonly categories = CATEGORY_LABELS;
}

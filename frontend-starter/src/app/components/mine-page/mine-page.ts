import { Component, inject, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { Car, STATUS_LABELS } from '../../shared/models/car.model';
import { CarService } from '../../shared/services/car.service';
import { apiErrorMessage } from '../../shared/utils/api-error';
import { CarDialogComponent } from '../car-dialog/car-dialog';

/** The cars proposed by the connected user, with their moderation status. */
@Component({
  imports: [RouterLink],
  templateUrl: './mine-page.html',
  styleUrl: './mine-page.css',
})
export class MinePageComponent implements OnInit {
  private readonly service = inject(CarService);
  private readonly dialog = inject(MatDialog);

  readonly statuses = STATUS_LABELS;
  readonly cars = signal<Car[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.service.mine().subscribe({
      next: (cars) => {
        this.cars.set(cars);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('[MinePage] Propositions illisibles', error);
        this.error.set(apiErrorMessage(error, 'Impossible de charger vos propositions'));
        this.loading.set(false);
      },
    });
  }

  open(car: Car): void {
    CarDialogComponent.open(this.dialog, car);
  }
}

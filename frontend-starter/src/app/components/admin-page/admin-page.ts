import { Component, inject, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Car, CATEGORY_LABELS } from '../../shared/models/car.model';
import { CarService } from '../../shared/services/car.service';
import { apiErrorMessage } from '../../shared/utils/api-error';
import { CarDialogComponent } from '../car-dialog/car-dialog';

/** Moderation queue: approve or reject the pending proposals. */
@Component({
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.css',
})
export class AdminPageComponent implements OnInit {
  private readonly service = inject(CarService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly categories = CATEGORY_LABELS;
  readonly cars = signal<Car[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly busy = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.pending().subscribe({
      next: (cars) => {
        this.cars.set(cars);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('[AdminPage] File illisible', error);
        this.error.set(apiErrorMessage(error, 'Impossible de charger les propositions'));
        this.loading.set(false);
      },
    });
  }

  decide(car: Car, status: 'approved' | 'rejected', reason = ''): void {
    if (this.busy()) return;

    this.busy.set(car.id);
    this.service.setStatus(car.id, status, reason.trim()).subscribe({
      next: () => {
        this.busy.set('');
        this.cars.update((cars) => cars.filter((other) => other.id !== car.id));
        const verdict = status === 'approved' ? 'publiée' : 'refusée';
        this.snackBar.open(`${car.brand} ${car.model} ${verdict}.`, 'OK', { duration: 4000, panelClass: 'snack-success' });
      },
      error: (error: unknown) => {
        console.error('[AdminPage] Décision refusée', error);
        this.busy.set('');
        this.snackBar.open(apiErrorMessage(error, 'Action impossible'), 'OK', { duration: 7000, panelClass: 'snack-error' });
        this.load();
      },
    });
  }

  open(car: Car): void {
    CarDialogComponent.open(this.dialog, car)
      .afterClosed()
      .subscribe((result) => {
        if (result === 'deleted') this.load();
      });
  }
}

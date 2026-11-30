import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Car, CATEGORY_LABELS, DRIVETRAIN_LABELS } from '../../shared/models/car.model';
import { AuthService } from '../../shared/services/auth.service';
import { CarService } from '../../shared/services/car.service';
import { CompareService } from '../../shared/services/compare.service';
import { FavoriteService } from '../../shared/services/favorite.service';
import { apiErrorMessage } from '../../shared/utils/api-error';

/** Detail popup of a car. Closes with `'deleted'` when an administrator removed it. */
@Component({
  imports: [DecimalPipe],
  templateUrl: './car-dialog.html',
  styleUrl: './car-dialog.css',
})
export class CarDialogComponent {
  readonly car = inject<Car>(MAT_DIALOG_DATA);
  readonly ref = inject<MatDialogRef<CarDialogComponent, 'deleted'>>(MatDialogRef);
  readonly auth = inject(AuthService);
  readonly favorites = inject(FavoriteService);
  readonly compare = inject(CompareService);
  private readonly cars = inject(CarService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly categories = CATEGORY_LABELS;
  readonly drivetrains = DRIVETRAIN_LABELS;
  readonly deleting = signal(false);

  /** Single place that defines how the popup is opened. */
  static open(dialog: MatDialog, car: Car) {
    return dialog.open<CarDialogComponent, Car, 'deleted'>(CarDialogComponent, {
      data: car,
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '92vh',
      autoFocus: 'dialog',
      ariaLabelledBy: 'car-title',
    });
  }

  edit(): void {
    this.ref.close();
    void this.router.navigate(['/cars', this.car.id, 'edit']);
  }

  remove(): void {
    if (this.deleting() || !confirm(`Supprimer définitivement « ${this.car.brand} ${this.car.model} » ?`)) return;

    this.deleting.set(true);
    this.cars.delete(this.car.id).subscribe({
      next: () => {
        if (this.compare.has(this.car.id)) this.compare.toggle(this.car);
        this.favorites.load();
        this.snackBar.open('Voiture supprimée.', 'OK', { duration: 4000, panelClass: 'snack-success' });
        this.ref.close('deleted');
      },
      error: (error: unknown) => {
        console.error('[CarDialog] Suppression impossible', error);
        this.deleting.set(false);
        this.snackBar.open(apiErrorMessage(error, 'Suppression impossible'), 'OK', { duration: 7000, panelClass: 'snack-error' });
      },
    });
  }
}

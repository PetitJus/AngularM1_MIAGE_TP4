import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { CATEGORY_LABELS, DRIVETRAIN_LABELS } from '../../shared/models/car.model';
import { AuthService } from '../../shared/services/auth.service';
import { CarService } from '../../shared/services/car.service';
import { apiErrorMessage } from '../../shared/utils/api-error';
import { PHOTO_TYPES, SOUND_TYPES, validateFile } from '../../shared/utils/car-files';

const text = (...validators: typeof Validators.required[]) => new FormControl('', { nonNullable: true, validators });
const number = (min: number, max: number, required = false) =>
  new FormControl<number | null>(null, [
    Validators.min(min),
    Validators.max(max),
    ...(required ? [Validators.required] : []),
  ]);

/** Proposes a new car, or edits an existing one (administrators, route `cars/:id/edit`). */
@Component({
  imports: [ReactiveFormsModule],
  templateUrl: './car-form-page.html',
  styleUrl: './car-form-page.css',
})
export class CarFormPageComponent implements OnInit {
  private readonly cars = inject(CarService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  readonly auth = inject(AuthService);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  readonly categories = Object.entries(CATEGORY_LABELS);
  readonly drivetrains = Object.entries(DRIVETRAIN_LABELS);
  readonly photoAccept = PHOTO_TYPES.join(',');
  readonly soundAccept = SOUND_TYPES.join(',');

  readonly submitting = signal(false);
  readonly error = signal('');
  readonly preview = signal('');
  private photo: File | null = null;
  private sound: File | null = null;

  // Mêmes bornes que le schéma Mongoose.
  readonly form = new FormGroup({
    brand: text(Validators.required),
    model: text(Validators.required),
    version: text(),
    category: text(Validators.required),
    country: text(Validators.required),
    yearStart: number(1989, 2008, true),
    yearEnd: number(1989, 2030),
    power: number(1, 2000, true),
    torque: number(1, 3000),
    displacement: number(0, 10000),
    engine: text(),
    drivetrain: text(Validators.required),
    gearbox: text(),
    weight: number(300, 5000),
    zeroTo100: number(1, 60),
    topSpeed: number(50, 500),
    priceNew: number(0, 10_000_000),
    priceNow: number(0, 10_000_000),
    description: text(),
  });

  ngOnInit(): void {
    if (!this.id) return;

    this.cars.get(this.id).subscribe({
      next: (car) => {
        this.form.patchValue(car);
        this.preview.set(car.photoUrl ?? '');
      },
      error: (error: unknown) => {
        console.error('[CarFormPage] Voiture illisible', error);
        this.error.set(apiErrorMessage(error, 'Impossible de charger cette voiture'));
      },
    });
  }

  pick(event: Event, kind: 'photo' | 'sound'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    const problem = file && validateFile(file, kind === 'photo' ? PHOTO_TYPES : SOUND_TYPES);

    this.error.set(problem ?? '');
    if (problem) input.value = '';
    const accepted = problem ? null : file;

    if (kind === 'sound') {
      this.sound = accepted;
      return;
    }
    this.photo = accepted;
    if (accepted) this.preview.set(URL.createObjectURL(accepted));
  }

  submit(): void {
    if (this.submitting()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Vérifiez les champs marqués en rouge.');
      return;
    }
    if (!this.id && !this.photo) {
      this.error.set('Une photo est requise.');
      return;
    }

    const body = new FormData();
    for (const [key, value] of Object.entries(this.form.getRawValue())) {
      // À la modification, une chaîne vide efface la valeur ; à la création elle est inutile.
      if (this.id || (value !== null && value !== '')) body.append(key, value === null ? '' : String(value));
    }
    if (this.photo) body.append('photo', this.photo);
    if (this.sound) body.append('sound', this.sound);

    this.submitting.set(true);
    this.error.set('');
    const request = this.id ? this.cars.update(this.id, body) : this.cars.create(body);

    request.subscribe({
      next: (car) => {
        const message = this.id
          ? 'Voiture mise à jour.'
          : car.status === 'approved'
            ? 'Voiture publiée.'
            : 'Proposition envoyée : un administrateur doit la valider.';
        this.snackBar.open(message, 'OK', { duration: 5000, panelClass: 'snack-success' });
        void this.router.navigateByUrl(car.status === 'pending' ? '/mine' : '/');
      },
      error: (error: unknown) => {
        console.error('[CarFormPage] Envoi refusé', error);
        this.error.set(apiErrorMessage(error, 'Impossible d’enregistrer la voiture'));
        this.submitting.set(false);
      },
    });
  }
}

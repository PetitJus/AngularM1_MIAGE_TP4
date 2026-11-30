import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { catchError, debounceTime, of, Subject, switchMap } from 'rxjs';
import { Car, CarFilters, CATEGORY_LABELS, DRIVETRAIN_LABELS } from '../../shared/models/car.model';
import { CarService } from '../../shared/services/car.service';
import { apiErrorMessage } from '../../shared/utils/api-error';
import { CarCardComponent } from '../car-card/car-card';
import { CarDialogComponent } from '../car-dialog/car-dialog';

const NO_FILTER: CarFilters = {
  q: '', category: '', brand: '', country: '', drivetrain: '',
  powerMin: '', powerMax: '', yearMin: '', yearMax: '', sort: 'brand',
};

export const SEARCH_DEBOUNCE_MS = 300;

/** Home page: search, filters and an infinitely scrolling grid of cars. */
@Component({
  imports: [ReactiveFormsModule, CarCardComponent],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.css',
})
export class CatalogPageComponent {
  private readonly service = inject(CarService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sentinel = viewChild.required<ElementRef<HTMLElement>>('sentinel');
  private observer?: IntersectionObserver;

  readonly categories = Object.entries(CATEGORY_LABELS);
  readonly drivetrains = Object.entries(DRIVETRAIN_LABELS);

  readonly cars = signal<Car[]>([]);
  readonly total = signal(0);
  readonly page = signal(0);
  readonly pages = signal(1);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly brands = signal<string[]>([]);
  readonly countries = signal<string[]>([]);

  readonly form = new FormGroup(
    Object.fromEntries(
      Object.entries(NO_FILTER).map(([name, value]) => [name, new FormControl(value, { nonNullable: true })]),
    ) as { [K in keyof CarFilters]: FormControl<string> },
  );

  /** Filtres de la liste affichée : « charger la suite » ne doit pas en mélanger deux. */
  private applied: CarFilters = NO_FILTER;
  private readonly requests = new Subject<number>();

  constructor() {
    // switchMap annule la requête précédente : une réponse lente ne peut pas écraser une plus récente.
    this.requests
      .pipe(
        switchMap((page) =>
          this.service.list(this.applied, page).pipe(
            catchError((error: unknown) => {
              console.error('[CatalogPage] Liste indisponible', error);
              this.error.set(apiErrorMessage(error, 'Impossible de charger le catalogue'));
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        this.loading.set(false);
        if (!result) return;
        this.cars.update((cars) => (result.page === 1 ? result.items : [...cars, ...result.items]));
        this.page.set(result.page);
        this.pages.set(result.pages);
        this.total.set(result.total);
        this.watchSentinel();
      });

    this.form.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe(() => this.reload());

    this.service.facets().subscribe({
      next: ({ brands, countries }) => {
        this.brands.set(brands);
        this.countries.set(countries);
      },
      error: (error: unknown) => console.error('[CatalogPage] Listes de filtres indisponibles', error),
    });

    this.reload();

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) this.loadMore();
        },
        { rootMargin: '400px' },
      );
      this.watchSentinel();
    });
    this.destroyRef.onDestroy(() => this.observer?.disconnect());
  }

  reload(): void {
    this.applied = this.form.getRawValue();
    this.page.set(0);
    this.fetch(1);
  }

  loadMore(): void {
    if (this.loading() || this.error() || this.page() === 0 || this.page() >= this.pages()) return;
    this.fetch(this.page() + 1);
  }

  retry(): void {
    this.fetch(this.page() + 1);
  }

  reset(): void {
    this.form.reset();
  }

  open(car: Car): void {
    CarDialogComponent.open(this.dialog, car)
      .afterClosed()
      .subscribe((result) => {
        if (result === 'deleted') this.reload();
      });
  }

  private fetch(page: number): void {
    this.loading.set(true);
    this.error.set('');
    this.requests.next(page);
  }

  /** Ré-observer force un nouveau signal si le bas de page est encore visible après un chargement. */
  private watchSentinel(): void {
    const element = this.sentinel().nativeElement;
    this.observer?.unobserve(element);
    this.observer?.observe(element);
  }
}

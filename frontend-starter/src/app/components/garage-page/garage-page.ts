import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { Car } from '../../shared/models/car.model';
import { FavoriteService } from '../../shared/services/favorite.service';
import { CarCardComponent } from '../car-card/car-card';
import { CarDialogComponent } from '../car-dialog/car-dialog';

/** The favourite cars of the connected user. */
@Component({
  imports: [CarCardComponent, RouterLink],
  templateUrl: './garage-page.html',
  styleUrl: './garage-page.css',
})
export class GaragePageComponent implements OnInit {
  readonly favorites = inject(FavoriteService);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.favorites.load();
  }

  open(car: Car): void {
    CarDialogComponent.open(this.dialog, car);
  }
}

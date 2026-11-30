import { Routes } from '@angular/router';
import { adminGuard } from './shared/guards/admin.guard';
import { authGuard } from './shared/guards/auth.guard';
import { AdminPageComponent } from './components/admin-page/admin-page';
import { CarFormPageComponent } from './components/car-form-page/car-form-page';
import { CatalogPageComponent } from './components/catalog-page/catalog-page';
import { ComparePageComponent } from './components/compare-page/compare-page';
import { GaragePageComponent } from './components/garage-page/garage-page';
import { LoginPageComponent } from './components/login-page/login-page';
import { MinePageComponent } from './components/mine-page/mine-page';
import { ProfilePageComponent } from './components/profile-page/profile-page';
import { RegisterPageComponent } from './components/register-page/register-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: CatalogPageComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },
  { path: 'profile', component: ProfilePageComponent, canActivate: [authGuard] },
  { path: 'garage', component: GaragePageComponent, canActivate: [authGuard] },
  { path: 'compare', component: ComparePageComponent, canActivate: [authGuard] },
  { path: 'propose', component: CarFormPageComponent, canActivate: [authGuard] },
  { path: 'mine', component: MinePageComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminPageComponent, canActivate: [authGuard, adminGuard] },
  { path: 'cars/:id/edit', component: CarFormPageComponent, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: '' },
];

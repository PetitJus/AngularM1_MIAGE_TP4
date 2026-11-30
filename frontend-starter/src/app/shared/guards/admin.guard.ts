import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Reserves a route to administrators. This is a convenience for the interface only:
 * the API checks the role again on every admin request.
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const home = inject(Router).createUrlTree(['/']);

  if (!auth.isAuthenticated()) return home;

  // Après un rechargement de page, le profil n'est pas encore en mémoire.
  const user = auth.currentUser();
  const user$ = user ? of(user) : auth.profile();

  return user$.pipe(
    map((current) => (current.role === 'admin' ? true : home)),
    catchError((error: unknown) => {
      console.error('[adminGuard] Profil illisible', error);
      return of(home);
    }),
  );
};

import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../services/auth.service';
import { adminGuard } from './admin.guard';

function run(role: 'user' | 'admin'): Promise<boolean | UrlTree> {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: AuthService,
        useValue: { isAuthenticated: () => true, currentUser: () => null, profile: () => of({ role }) },
      },
    ],
  });
  return new Promise((resolve) => {
    const result = TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Observable<boolean | UrlTree>;
    result.subscribe(resolve);
  });
}

describe('adminGuard', () => {
  it('laisse passer un administrateur', async () => {
    expect(await run('admin')).toBe(true);
  });

  it('renvoie un utilisateur simple vers le catalogue', async () => {
    const result = await run('user');
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/');
  });
});

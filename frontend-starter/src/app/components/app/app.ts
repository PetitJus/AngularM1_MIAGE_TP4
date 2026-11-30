import { Component, effect, inject, untracked } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { CompareService } from '../../shared/services/compare.service';
import { FavoriteService } from '../../shared/services/favorite.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly compare = inject(CompareService);
  private readonly favorites = inject(FavoriteService);
  private readonly router = inject(Router);

  constructor() {
    // À chaque connexion ou déconnexion : recharger ou vider ce qui dépend de l'utilisateur.
    effect(() => {
      const token = this.auth.token();
      untracked(() => {
        if (!token) {
          this.favorites.clear();
          this.compare.clear();
          return;
        }
        this.favorites.load();
        if (!this.auth.currentUser()) {
          // Après un rechargement, le rôle (lien Administration) doit être relu.
          this.auth.profile().subscribe({
            error: (error: unknown) => console.error('[App] Profil illisible', error),
          });
        }
      });
    });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}

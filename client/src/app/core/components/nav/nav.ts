import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ReleaseNotesService } from '../../services/release-notes.service';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav.html',
  styleUrl: './nav.sass',
})
export class NavComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private rnService = inject(ReleaseNotesService);

  user            = this.auth.getUser();
  initials        = this.auth.initials;
  isAdmin         = this.auth.isAdmin();
  menuOpen        = signal(false);
  unreadNotes     = this.rnService.unreadCount;

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

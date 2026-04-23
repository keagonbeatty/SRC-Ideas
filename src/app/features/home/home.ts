import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SubmitIdeaComponent, IdeaFormValue } from './submit-idea/submit-idea';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SubmitIdeaComponent, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.sass',
})
export class HomeComponent implements OnInit {
  private auth   = inject(AuthService);
  private router = inject(Router);

  user       = this.auth.getUser();
  initials   = this.auth.initials;
  menuOpen   = signal(false);
  ideaModalOpen = signal(false);

  onIdeaSubmitted(idea: IdeaFormValue): void {
    // TODO: POST to API
    console.log('Idea submitted:', idea);
    this.ideaModalOpen.set(false);
  }

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

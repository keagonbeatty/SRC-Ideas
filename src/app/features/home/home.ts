import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {
  IdeaService,
  IdeaDto,
  VoteRequest,
  CreateCommentRequest,
} from '../../core/services/idea.service';
import { SubmitIdeaComponent, IdeaFormValue } from './submit-idea/submit-idea';
import { IdeaCardComponent } from './idea-card/idea-card';
import { EmptyStateComponent } from './empty-state/empty-state';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SubmitIdeaComponent, IdeaCardComponent, EmptyStateComponent, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.sass',
})
export class HomeComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private ideaService = inject(IdeaService);

  user = this.auth.getUser();
  initials = this.auth.initials;
  menuOpen = signal(false);
  ideaModalOpen = signal(false);
  ideas = signal<IdeaDto[]>([]);
  totalIdeas = computed(() => this.ideas().length);
  underReviewCount = computed(() => this.ideas().filter((i) => i.status === 'Under Review').length);
  implementedCount = computed(() => this.ideas().filter((i) => i.status === 'Implemented').length);
  mySubmissionsCount = computed(
    () => this.ideas().filter((i) => i.submittedById === this.user?.userId).length,
  );
  loadingIdeas = signal(false);

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadIdeas();
  }

  private loadIdeas(): void {
    this.loadingIdeas.set(true);
    this.ideaService.getAllIdeas().subscribe({
      next: (ideas) => {
        this.ideas.set(
          ideas.map((idea) => ({
            ...idea,
            comments: idea.comments ?? [],
          })),
        );
        this.loadingIdeas.set(false);
      },
      error: () => {
        this.loadingIdeas.set(false);
      },
    });
  }

  openSubmitModal(): void {
    this.ideaModalOpen.set(true);
  }

  closeSubmitModal(): void {
    this.ideaModalOpen.set(false);
  }

  onIdeaSubmitted(_: IdeaFormValue): void {
    this.closeSubmitModal();
    this.loadIdeas();
  }

  vote(ideaId: string, isUpvote: boolean): void {
    const request: VoteRequest = { isUpvote };
    this.ideaService.vote(ideaId, request).subscribe({
      next: () => this.loadIdeas(),
      error: () => {}, // Handle error
    });
  }

  addComment(ideaId: string, content: string): void {
    const request: CreateCommentRequest = { content };
    this.ideaService.addComment(ideaId, request).subscribe({
      next: (comment) => {
        // Update the idea's comments
        const ideas = this.ideas();
        const idea = ideas.find((i) => i.id === ideaId);
        if (idea) {
          idea.comments = [...(idea.comments ?? []), comment];
          this.ideas.set(ideas);
        }
      },
      error: () => {}, // Handle error
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

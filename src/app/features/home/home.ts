import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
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

const TIMEFRAMES = [
  { label: 'All time',    days: 0   },
  { label: 'Today',       days: 1   },
  { label: 'This week',   days: 7   },
  { label: 'This month',  days: 30  },
  { label: 'This year',   days: 365 },
] as const;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SubmitIdeaComponent, IdeaCardComponent, EmptyStateComponent, RouterLink, FormsModule],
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
  loadingIdeas = signal(false);

  readonly timeframes = TIMEFRAMES;

  filterSpace = signal('');
  filterFunctionalArea = signal('');
  filterDays = signal(0);

  spaces = computed(() => [...new Set(this.ideas().map((i) => i.spaceName))].sort());
  functionalAreas = computed(() => [...new Set(this.ideas().map((i) => i.functionalAreaName))].sort());

  filteredIdeas = computed(() => {
    const days = this.filterDays();
    const cutoff = days > 0 ? new Date(Date.now() - days * 86_400_000) : null;
    return this.ideas().filter((i) => {
      if (this.filterSpace() && i.spaceName !== this.filterSpace()) return false;
      if (this.filterFunctionalArea() && i.functionalAreaName !== this.filterFunctionalArea()) return false;
      if (cutoff && new Date(i.submittedAt) < cutoff) return false;
      return true;
    });
  });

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

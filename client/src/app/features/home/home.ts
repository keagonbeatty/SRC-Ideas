import { Component, computed, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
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
import { NavComponent } from '../../core/components/nav/nav';

const PAGE_SIZE = 10;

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
  imports: [SubmitIdeaComponent, IdeaCardComponent, EmptyStateComponent, FormsModule, NavComponent],
  templateUrl: './home.html',
  styleUrl: './home.sass',
})
export class HomeComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private ideaService = inject(IdeaService);

  user = this.auth.getUser();
  ideaModalOpen = signal(false);
  ideas = signal<IdeaDto[]>([]);
  loadingIdeas = signal(false);

  readonly timeframes = TIMEFRAMES;

  filterSearch = signal('');
  filterSpace = signal('');
  filterFunctionalArea = signal('');
  filterDays = signal(0);
  currentPage = signal(1);

  constructor() {
    effect(() => {
      this.filterSearch();
      this.filterSpace();
      this.filterFunctionalArea();
      this.filterDays();
      untracked(() => this.currentPage.set(1));
    });
  }

  spaces = computed(() => [...new Set(this.ideas().map((i) => i.spaceName))].sort());
  functionalAreas = computed(() => [...new Set(this.ideas().map((i) => i.functionalAreaName))].sort());

  filteredIdeas = computed(() => {
    const days = this.filterDays();
    const cutoff = days > 0 ? new Date(Date.now() - days * 86_400_000) : null;
    const query = this.filterSearch().trim().toLowerCase();
    return this.ideas().filter((i) => {
      if (this.filterSpace() && i.spaceName !== this.filterSpace()) return false;
      if (this.filterFunctionalArea() && i.functionalAreaName !== this.filterFunctionalArea()) return false;
      if (cutoff && new Date(i.submittedAt) < cutoff) return false;
      if (query && !i.title.toLowerCase().includes(query) && !i.summary.toLowerCase().includes(query)) return false;
      return true;
    });
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredIdeas().length / PAGE_SIZE)));

  pageNumbers = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  pagedIdeas = computed(() => {
    const start = (this.currentPage() - 1) * PAGE_SIZE;
    return this.filteredIdeas().slice(start, start + PAGE_SIZE);
  });

  setPage(page: number): void {
    this.currentPage.set(Math.max(1, Math.min(page, this.totalPages())));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadIdeas(true);
  }

  private loadIdeas(showSpinner = false): void {
    if (showSpinner) this.loadingIdeas.set(true);
    this.ideaService.getAllIdeas().subscribe({
      next: (ideas) => {
        this.ideas.set(ideas.map((idea) => ({ ...idea, comments: idea.comments ?? [] })));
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

}

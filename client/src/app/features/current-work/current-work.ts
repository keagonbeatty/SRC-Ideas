import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavComponent } from '../../core/components/nav/nav';
import { JiraService, JiraEpicDto } from '../../core/services/jira.service';

export type EpicStatus   = 'In Progress' | 'To Do' | 'Blocked' | 'Done';
export type EpicPriority = 'Highest' | 'High' | 'Medium' | 'Low';

// Keep JiraEpic as an alias so the template stays unchanged
export type JiraEpic = JiraEpicDto;

const STATUS_ORDER: EpicStatus[] = ['In Progress', 'Blocked', 'To Do', 'Done'];

@Component({
  selector: 'app-current-work',
  standalone: true,
  imports: [CommonModule, FormsModule, NavComponent, RouterLink],
  templateUrl: './current-work.html',
  styleUrl: './current-work.sass',
})
export class CurrentWorkComponent implements OnInit {
  private jiraService = inject(JiraService);

  readonly allStatuses: EpicStatus[] = STATUS_ORDER;
  readonly allFunctionalAreas = signal<string[]>([]);

  space         = signal('');
  rawEpics      = signal<JiraEpic[]>([]);
  loading       = signal(true);
  notConfigured = signal(false);
  error         = signal('');

  activeStatus         = signal<EpicStatus | 'All'>('All');
  activeFunctionalArea = signal('');

  epics = computed(() => {
    const status = this.activeStatus();
    const fa     = this.activeFunctionalArea();
    return this.rawEpics().filter(e => {
      if (status !== 'All' && e.status !== status) return false;
      if (fa && e.functionalArea !== fa)            return false;
      return true;
    });
  });

  countFor(status: EpicStatus): number {
    const fa = this.activeFunctionalArea();
    return this.rawEpics().filter(
      e => e.status === status && (!fa || e.functionalArea === fa)
    ).length;
  }

  ngOnInit(): void {
    this.jiraService.getEpics().subscribe({
      next: epics => {
        if (epics.length === 0) {
          // Empty result can mean "not configured" — confirm with config check
          this.jiraService.getConfig().subscribe({
            next: cfg => {
              this.notConfigured.set(!cfg.isConfigured);
              this.loading.set(false);
            },
            error: () => this.loading.set(false),
          });
          return;
        }

        this.rawEpics.set(epics);
        this.space.set(epics[0]?.key.split('-')[0] ?? '');
        this.allFunctionalAreas.set(
          [...new Set(epics.map(e => e.functionalArea))].sort()
        );
        this.loading.set(false);
      },
      error: err => {
        this.error.set(err.status === 0
          ? 'Could not reach the API. Is the server running?'
          : `Error ${err.status}: ${err.statusText}`);
        this.loading.set(false);
      },
    });
  }

  progress(epic: JiraEpic): number {
    if (epic.storiesTotal === 0) return 0;
    return Math.round((epic.storiesDone / epic.storiesTotal) * 100);
  }

  isOverdue(dueDate: string): boolean {
    return !!dueDate && new Date(dueDate) < new Date();
  }
}

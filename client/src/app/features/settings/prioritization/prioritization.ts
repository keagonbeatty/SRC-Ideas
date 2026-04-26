import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import {
  AdminService,
  PrioritizationSessionDto,
  PrioritizationStatusDto,
} from '../../../core/services/admin.service';

@Component({
  selector: 'app-settings-prioritization',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './prioritization.html',
  styleUrl: './prioritization.sass',
})
export class PrioritizationComponent implements OnInit {
  private admin = inject(AdminService);
  private fb    = inject(FormBuilder);

  status    = signal<PrioritizationStatusDto | null>(null);
  formOpen  = signal(false);

  form = this.fb.nonNullable.group({
    title:        ['', Validators.required],
    votesPerUser: [3,  [Validators.required, Validators.min(1), Validators.max(100)]],
  });

  get active(): PrioritizationSessionDto | null {
    return this.status()?.active ?? null;
  }

  get history(): PrioritizationSessionDto[] {
    return this.status()?.history ?? [];
  }

  ngOnInit(): void {
    this.load();
  }

  openForm(): void {
    this.form.reset({ title: '', votesPerUser: 3 });
    this.formOpen.set(true);
  }

  cancelForm(): void {
    this.formOpen.set(false);
  }

  start(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { title, votesPerUser } = this.form.getRawValue();
    this.admin.startPrioritization(title, votesPerUser)
      .subscribe(() => { this.formOpen.set(false); this.load(); });
  }

  end(): void {
    this.admin.endPrioritization().subscribe(() => this.load());
  }

  duration(session: PrioritizationSessionDto): string {
    const end   = session.endedAt ? new Date(session.endedAt) : new Date();
    const ms    = end.getTime() - new Date(session.startedAt).getTime();
    const hours = Math.floor(ms / 3_600_000);
    const mins  = Math.floor((ms % 3_600_000) / 60_000);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }

  private load(): void {
    this.admin.getPrioritizationStatus().subscribe(s => this.status.set(s));
  }
}

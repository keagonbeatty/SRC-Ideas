import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService, AdminDivisionDto } from '../../../core/services/admin.service';

@Component({
  selector: 'app-settings-divisions',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './divisions.html',
  styleUrl: './divisions.sass',
})
export class DivisionsComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private admin = inject(AdminService);

  divisions = signal<AdminDivisionDto[]>([]);
  formMode  = signal<'idle' | 'add' | 'edit'>('idle');
  editing   = signal<AdminDivisionDto | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });

  ngOnInit(): void {
    this.load();
  }

  openAdd(): void {
    this.form.reset();
    this.editing.set(null);
    this.formMode.set('add');
  }

  openEdit(division: AdminDivisionDto): void {
    this.form.setValue({ name: division.name });
    this.editing.set(division);
    this.formMode.set('edit');
  }

  cancel(): void {
    this.formMode.set('idle');
    this.editing.set(null);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const name    = this.form.getRawValue().name;
    const current = this.editing();
    const req     = current
      ? this.admin.updateDivision(current.id, name)
      : this.admin.createDivision(name);
    req.subscribe(() => { this.cancel(); this.load(); });
  }

  delete(id: string): void {
    this.admin.deleteDivision(id).subscribe(() => this.load());
  }

  private load(): void {
    this.admin.getDivisions().subscribe(d => this.divisions.set(d));
  }
}

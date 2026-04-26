import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService, AdminFaDto } from '../../../core/services/admin.service';

@Component({
  selector: 'app-settings-functional-areas',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './functional-areas.html',
  styleUrl: './functional-areas.sass',
})
export class FunctionalAreasComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private admin = inject(AdminService);

  functionalAreas = signal<AdminFaDto[]>([]);
  formMode        = signal<'idle' | 'add' | 'edit'>('idle');
  editing         = signal<AdminFaDto | null>(null);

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

  openEdit(fa: AdminFaDto): void {
    this.form.setValue({ name: fa.name });
    this.editing.set(fa);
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

    const req = current
      ? this.admin.updateFunctionalArea(current.id, name)
      : this.admin.createFunctionalArea(name);

    req.subscribe(() => { this.cancel(); this.load(); });
  }

  delete(id: string): void {
    this.admin.deleteFunctionalArea(id).subscribe(() => this.load());
  }

  private load(): void {
    this.admin.getFunctionalAreas().subscribe(f => this.functionalAreas.set(f));
  }
}

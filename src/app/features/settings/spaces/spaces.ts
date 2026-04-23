import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService, AdminSpaceDto, AdminFaDto } from '../../../core/services/admin.service';

@Component({
  selector: 'app-settings-spaces',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './spaces.html',
  styleUrl: './spaces.sass',
})
export class SpacesComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private admin = inject(AdminService);

  spaces           = signal<AdminSpaceDto[]>([]);
  functionalAreas  = signal<AdminFaDto[]>([]);
  formMode         = signal<'idle' | 'add' | 'edit'>('idle');
  editing          = signal<AdminSpaceDto | null>(null);
  selectedFaIds    = signal<Set<string>>(new Set());

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });

  allFaOptions = computed(() =>
    this.functionalAreas().map(fa => ({
      ...fa,
      checked: this.selectedFaIds().has(fa.id),
    }))
  );

  ngOnInit(): void {
    this.load();
  }

  openAdd(): void {
    this.form.reset();
    this.selectedFaIds.set(new Set());
    this.editing.set(null);
    this.formMode.set('add');
  }

  openEdit(space: AdminSpaceDto): void {
    this.form.setValue({ name: space.name });
    this.selectedFaIds.set(new Set(space.functionalAreas.map(f => f.id)));
    this.editing.set(space);
    this.formMode.set('edit');
  }

  cancel(): void {
    this.formMode.set('idle');
    this.editing.set(null);
  }

  toggleFa(id: string): void {
    this.selectedFaIds.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const name    = this.form.getRawValue().name;
    const faIds   = [...this.selectedFaIds()];
    const current = this.editing();

    const req = current
      ? this.admin.updateSpace(current.id, name, faIds)
      : this.admin.createSpace(name, faIds);

    req.subscribe(() => { this.cancel(); this.load(); });
  }

  delete(id: string): void {
    this.admin.deleteSpace(id).subscribe(() => this.load());
  }

  private load(): void {
    this.admin.getSpaces().subscribe(s => this.spaces.set(s));
    this.admin.getFunctionalAreas().subscribe(f => this.functionalAreas.set(f));
  }
}

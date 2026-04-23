import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AdminService, AdminSpaceDto, AdminFaDto } from '../../core/services/admin.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.sass',
})
export class AdminComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private admin   = inject(AdminService);
  private auth    = inject(AuthService);
  private router  = inject(Router);

  user     = this.auth.getUser();
  initials = this.auth.initials;

  // ── Spaces state ────────────────────────────────────────────────────────────

  spaces        = signal<AdminSpaceDto[]>([]);
  spaceFormMode = signal<'idle' | 'add' | 'edit'>('idle');
  editingSpace  = signal<AdminSpaceDto | null>(null);
  selectedFaIds = signal<Set<string>>(new Set());

  spaceForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });

  // ── Functional Areas state ───────────────────────────────────────────────────

  functionalAreas = signal<AdminFaDto[]>([]);
  faFormMode      = signal<'idle' | 'add' | 'edit'>('idle');
  editingFa       = signal<AdminFaDto | null>(null);

  faForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });

  // ── Derived ─────────────────────────────────────────────────────────────────

  allFaOptions = computed(() =>
    this.functionalAreas().map(fa => ({
      ...fa,
      checked: this.selectedFaIds().has(fa.id),
    }))
  );

  ngOnInit(): void {
    this.loadAll();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  // ── Spaces CRUD ──────────────────────────────────────────────────────────────

  openAddSpace(): void {
    this.spaceForm.reset();
    this.selectedFaIds.set(new Set());
    this.editingSpace.set(null);
    this.spaceFormMode.set('add');
  }

  openEditSpace(space: AdminSpaceDto): void {
    this.spaceForm.setValue({ name: space.name });
    this.selectedFaIds.set(new Set(space.functionalAreas.map(f => f.id)));
    this.editingSpace.set(space);
    this.spaceFormMode.set('edit');
  }

  cancelSpaceForm(): void {
    this.spaceFormMode.set('idle');
    this.editingSpace.set(null);
  }

  toggleFa(id: string): void {
    this.selectedFaIds.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  saveSpace(): void {
    if (this.spaceForm.invalid) { this.spaceForm.markAllAsTouched(); return; }

    const name  = this.spaceForm.getRawValue().name;
    const faIds = [...this.selectedFaIds()];

    const editing = this.editingSpace();

    const req = editing
      ? this.admin.updateSpace(editing.id, name, faIds)
      : this.admin.createSpace(name, faIds);

    req.subscribe(() => { this.cancelSpaceForm(); this.loadAll(); });
  }

  deleteSpace(id: string): void {
    this.admin.deleteSpace(id).subscribe(() => this.loadAll());
  }

  // ── Functional Areas CRUD ────────────────────────────────────────────────────

  openAddFa(): void {
    this.faForm.reset();
    this.editingFa.set(null);
    this.faFormMode.set('add');
  }

  openEditFa(fa: AdminFaDto): void {
    this.faForm.setValue({ name: fa.name });
    this.editingFa.set(fa);
    this.faFormMode.set('edit');
  }

  cancelFaForm(): void {
    this.faFormMode.set('idle');
    this.editingFa.set(null);
  }

  saveFa(): void {
    if (this.faForm.invalid) { this.faForm.markAllAsTouched(); return; }

    const name     = this.faForm.getRawValue().name;
    const editing  = this.editingFa();

    const req = editing
      ? this.admin.updateFunctionalArea(editing.id, name)
      : this.admin.createFunctionalArea(name);

    req.subscribe(() => { this.cancelFaForm(); this.loadAll(); });
  }

  deleteFa(id: string): void {
    this.admin.deleteFunctionalArea(id).subscribe(() => this.loadAll());
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  private loadAll(): void {
    this.admin.getSpaces().subscribe(s => this.spaces.set(s));
    this.admin.getFunctionalAreas().subscribe(f => this.functionalAreas.set(f));
  }
}

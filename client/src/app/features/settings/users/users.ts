import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService, AdminDivisionDto, AdminUserDto } from '../../../core/services/admin.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-settings-users',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './users.html',
  styleUrl: './users.sass',
})
export class UsersComponent implements OnInit {
  private admin = inject(AdminService);
  private auth  = inject(AuthService);
  private fb    = inject(FormBuilder);

  users         = signal<AdminUserDto[]>([]);
  divisions     = signal<AdminDivisionDto[]>([]);
  formMode      = signal<'idle' | 'edit'>('idle');
  editing       = signal<AdminUserDto | null>(null);
  currentUserId = this.auth.getUser()?.userId;

  readonly roles = ['Admin', 'User'];

  form = this.fb.nonNullable.group({
    role:       ['',   Validators.required],
    divisionId: ['' as string | null],
    position:   [''],
    voter:      [false],
    weight:     [1,    [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    this.load();
    this.admin.getDivisions().subscribe(d => this.divisions.set(d));
  }

  getInitials(user: AdminUserDto): string {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }

  openEdit(user: AdminUserDto): void {
    this.form.setValue({
      role:       user.role,
      divisionId: user.divisionId ?? null,
      position:   user.position ?? '',
      voter:      user.voter,
      weight:     user.weight,
    });
    this.editing.set(user);
    this.formMode.set('edit');
  }

  cancel(): void {
    this.formMode.set('idle');
    this.editing.set(null);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { role, divisionId, position, voter, weight } = this.form.getRawValue();
    const current = this.editing()!;
    this.admin.updateUser(current.id, {
      role,
      divisionId: divisionId || null,
      position:   position || null,
      voter,
      weight,
    }).subscribe(() => { this.cancel(); this.load(); });
  }

  delete(id: string): void {
    this.admin.deleteUser(id).subscribe(() => this.load());
  }

  private load(): void {
    this.admin.getUsers().subscribe(u => this.users.set(u));
  }
}

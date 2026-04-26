import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, AuthUser } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.sass',
})
export class LoginComponent {
  private fb      = inject(FormBuilder);
  private http    = inject(HttpClient);
  private router  = inject(Router);
  private auth    = inject(AuthService);

  signInMethod = signal<'microsoft' | 'email'>('microsoft');
  showPassword = signal(false);
  loading      = signal(false);
  serverError  = signal('');

  form = this.fb.nonNullable.group({
    email:      ['', [Validators.required, Validators.email]],
    password:   ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false],
  });

  get emailError(): string {
    const ctrl = this.form.controls.email;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Email is required';
    if (ctrl.hasError('email')) return 'Enter a valid email address';
    return '';
  }

  get passwordError(): string {
    const ctrl = this.form.controls.password;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Password is required';
    if (ctrl.hasError('minlength')) return 'Password must be at least 6 characters';
    return '';
  }

  onLogin(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.serverError.set('');

    const { email, password } = this.form.getRawValue();

    this.http.post<AuthUser>('http://localhost:5001/api/auth/login', { email, password })
      .subscribe({
        next: user => {
          this.auth.setUser(user);
          this.router.navigate(['/home']);
        },
        error: err => {
          this.serverError.set(err.error?.message ?? 'Login failed. Please try again.');
          this.loading.set(false);
        },
      });
  }

  onAzureLogin(): void {
    // TODO: redirect to Azure AD OAuth flow
  }
}

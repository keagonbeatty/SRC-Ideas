import { Component, inject, signal, computed } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterLink } from '@angular/router';

function passwordsMatch(ctrl: AbstractControl): ValidationErrors | null {
  const password = ctrl.get('password')?.value;
  const confirm = ctrl.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordsMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.sass',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);

  showPassword = signal(false);
  showConfirm = signal(false);

  form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch }
  );

  passwordStrength = computed(() => {
    const pw = this.form.controls.password.value;
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  });

  strengthLabel = computed(() => {
    const s = this.passwordStrength();
    if (s === 0) return '';
    if (s === 1) return 'Weak';
    if (s === 2) return 'Fair';
    if (s === 3) return 'Good';
    return 'Strong';
  });

  get nameError(): string {
    const ctrl = this.form.controls.fullName;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Full name is required';
    if (ctrl.hasError('minlength')) return 'Name must be at least 2 characters';
    return '';
  }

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
    if (ctrl.hasError('minlength')) return 'Password must be at least 8 characters';
    return '';
  }

  get confirmError(): string {
    const ctrl = this.form.controls.confirmPassword;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Please confirm your password';
    if (this.form.hasError('passwordsMismatch')) return 'Passwords do not match';
    return '';
  }

  onRegister(): void {
    if (this.form.valid) {
      // TODO: dispatch register action
      console.log('register', this.form.value);
    } else {
      this.form.markAllAsTouched();
    }
  }
}

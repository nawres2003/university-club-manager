import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  mode = signal<'login' | 'register'>('login');
  error = signal('');
  busy = signal(false);
  showPassword = signal(false);

  form = this.fb.nonNullable.group({
    displayName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  setMode(m: 'login' | 'register') {
    this.mode.set(m);
    this.error.set('');
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.mode() === 'register' && !this.form.value.displayName?.trim()) {
      this.error.set('Le nom est obligatoire.');
      return;
    }

    this.busy.set(true);
    this.error.set('');
    const { displayName, email, password } = this.form.getRawValue();

    try {
      if (this.mode() === 'login') {
        await this.auth.login(email, password);
      } else {
        await this.auth.register(email, password, displayName.trim());
      }
      await this.router.navigate(['/dashboard']);
    } catch (e: any) {
      this.error.set(this.translateError(e?.code));
    } finally {
      this.busy.set(false);
    }
  }

  private translateError(code: string): string {
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'E-mail ou mot de passe incorrect.';
      case 'auth/email-already-in-use':
        return 'Cet e-mail est déjà utilisé.';
      case 'auth/weak-password':
        return 'Mot de passe trop faible (6 caractères minimum).';
      case 'auth/invalid-email':
        return 'Adresse e-mail invalide.';
      default:
        return 'Une erreur est survenue. Réessaie.';
    }
  }
}
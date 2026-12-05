import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <section class="login">
      <div class="login-panel">
        <h1>Tienda<span>APF3</span></h1>
        <p class="lead">Inventario, categorías y ventas en un solo lugar.</p>
      </div>
      <form class="login-form" [formGroup]="form" (ngSubmit)="entrar()" novalidate>
        <h2>Inicia sesión</h2>
        <label>Usuario
          <input formControlName="username" autocomplete="username" />
        </label>
        @if (campoInvalido('username')) {
          <p class="error">Escribe tu usuario (mínimo 3 caracteres).</p>
        }
        <label>Contraseña
          <input type="password" formControlName="password" autocomplete="current-password" />
        </label>
        @if (campoInvalido('password')) {
          <p class="error">Escribe tu contraseña (mínimo 4 caracteres).</p>
        }
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button class="btn" type="submit" [disabled]="cargando()">
          {{ cargando() ? 'Entrando…' : 'Entrar' }}
        </button>
        <p class="ayuda">Prueba con <code>admin / admin123</code> o <code>user / user123</code>.</p>
      </form>
    </section>
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });
  readonly cargando = signal(false);
  readonly error = signal('');

  campoInvalido(nombre: 'username' | 'password'): boolean {
    const c = this.form.controls[nombre];
    return c.invalid && (c.touched || c.dirty);
  }

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    this.error.set('');
    const { username, password } = this.form.getRawValue();
    this.auth.login(username, password).subscribe({
      next: () => this.router.navigate(['/productos']),
      error: () => {
        this.cargando.set(false);
        this.error.set('Usuario o contraseña incorrectos.');
      },
    });
  }
}
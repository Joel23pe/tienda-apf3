import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login.page';

describe('LoginPage (formulario reactivo)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  it('es inválido cuando está vacío', () => {
    const page = TestBed.createComponent(LoginPage).componentInstance;
    expect(page.form.valid).toBe(false);
    expect(page.form.controls.username.hasError('required')).toBe(true);
  });

  it('exige mínimo de caracteres', () => {
    const page = TestBed.createComponent(LoginPage).componentInstance;
    page.form.setValue({ username: 'ab', password: '123' });
    expect(page.form.controls.username.hasError('minlength')).toBe(true);
    expect(page.form.controls.password.hasError('minlength')).toBe(true);
  });

  it('es válido con usuario y contraseña correctos', () => {
    const page = TestBed.createComponent(LoginPage).componentInstance;
    page.form.setValue({ username: 'admin', password: 'admin123' });
    expect(page.form.valid).toBe(true);
  });

  it('no muestra errores hasta que el usuario toca el campo', async () => {
    const fixture = TestBed.createComponent(LoginPage);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.error')).toBeNull();
  });
});
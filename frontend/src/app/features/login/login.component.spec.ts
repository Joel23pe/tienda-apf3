import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';

describe('LoginComponent (validación del formulario)', () => {
  let c: LoginComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    c = TestBed.createComponent(LoginComponent).componentInstance;
  });

  it('es inválido con campos vacíos', () => {
    expect(c.form.invalid).toBe(true);
  });

  it('exige mínimo 3 caracteres en usuario y 4 en contraseña', () => {
    c.form.setValue({ username: 'ab', password: '123' });
    expect(c.form.controls.username.hasError('minlength')).toBe(true);
    expect(c.form.controls.password.hasError('minlength')).toBe(true);
    c.form.setValue({ username: 'admin', password: 'admin123' });
    expect(c.form.valid).toBe(true);
  });

  it('enviar con formulario inválido no activa la carga', () => {
    c.enviar();
    expect(c.cargando()).toBe(false);
    expect(c.form.controls.username.touched).toBe(true);
  });
});
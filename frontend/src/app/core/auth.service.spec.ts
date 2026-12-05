import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('guarda el token solo en memoria tras el login', () => {
    service.login('admin', 'admin123').subscribe();
    const req = http.expectOne('/api/auth/signin');
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBe(true);
    req.flush({ token: 'abc', username: 'admin', roles: ['ROLE_ADMIN'] });

    expect(service.token).toBe('abc');
    expect(service.autenticado()).toBe(true);
    expect(service.esAdmin()).toBe(true);
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('limpia la sesión al cerrar sesión', () => {
    service.login('user', 'user123').subscribe();
    http.expectOne('/api/auth/signin').flush({ token: 't', username: 'user', roles: ['ROLE_USER'] });

    service.logout().subscribe();
    http.expectOne('/api/auth/logout').flush(null);

    expect(service.autenticado()).toBe(false);
    expect(service.token).toBeNull();
  });

  it('comparte una sola petición de refresh cuando hay varias a la vez', () => {
    service.refresh().subscribe();
    service.refresh().subscribe();
    const req = http.expectOne('/api/auth/refresh');
    req.flush({ token: 'nuevo', username: 'admin', roles: ['ROLE_ADMIN'] });
    expect(service.token).toBe('nuevo');
  });

  it('restaurar() deja la sesión vacía si no hay cookie válida', async () => {
    const promesa = service.restaurar();
    http.expectOne('/api/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });
    await promesa;
    expect(service.autenticado()).toBe(false);
  });
});
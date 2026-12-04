import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { fakeJwt } from '../testing-utils';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('login guarda el token y marca la sesión como iniciada', () => {
    const token = fakeJwt('ROLE_ADMIN');
    service.login({ username: 'admin', password: 'admin123' }).subscribe();
    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ token });
    expect(localStorage.getItem('token')).toBe(token);
    expect(service.logged()).toBe(true);
  });

  it('esAdmin es true solo con ROLE_ADMIN', () => {
    localStorage.setItem('token', fakeJwt('ROLE_ADMIN'));
    expect(service.esAdmin()).toBe(true);
    localStorage.setItem('token', fakeJwt('ROLE_USER'));
    expect(service.esAdmin()).toBe(false);
  });

  it('isLoggedIn es false con token vencido o inválido', () => {
    localStorage.setItem('token', fakeJwt('ROLE_USER', -10));
    expect(service.isLoggedIn()).toBe(false);
    localStorage.setItem('token', 'basura');
    expect(service.isLoggedIn()).toBe(false);
  });

  it('logout elimina el token', () => {
    localStorage.setItem('token', fakeJwt());
    service.logout();
    expect(localStorage.getItem('token')).toBeNull();
    expect(service.logged()).toBe(false);
  });
});
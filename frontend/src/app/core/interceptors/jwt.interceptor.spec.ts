import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { jwtInterceptor } from './jwt.interceptor';
import { fakeJwt } from '../testing-utils';

describe('jwtInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting()
      ]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('agrega Authorization: Bearer cuando hay token', () => {
    const token = fakeJwt();
    localStorage.setItem('token', token);
    client.get('/api/productos').subscribe();
    const req = http.expectOne('/api/productos');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    req.flush([]);
  });

  it('no agrega el encabezado en /api/auth/', () => {
    localStorage.setItem('token', fakeJwt());
    client.post('/api/auth/login', {}).subscribe();
    const req = http.expectOne('/api/auth/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('no agrega el encabezado si no hay token', () => {
    client.get('/api/productos').subscribe();
    const req = http.expectOne('/api/productos');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });
});
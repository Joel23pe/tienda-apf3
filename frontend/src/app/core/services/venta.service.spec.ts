import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { VentaService } from './venta.service';

describe('VentaService', () => {
  let service: VentaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(VentaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listar hace GET /api/ventas', () => {
    service.listar().subscribe();
    const req = http.expectOne('/api/ventas');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('registrar envía { items } por POST', () => {
    const items = [{ productoId: 1, cantidad: 2 }];
    service.registrar(items).subscribe();
    const req = http.expectOne('/api/ventas');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ items });
    req.flush({});
  });
});
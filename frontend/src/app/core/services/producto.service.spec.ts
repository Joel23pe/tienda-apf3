import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductoService } from './producto.service';

describe('ProductoService', () => {
  let service: ProductoService;
  let http: HttpTestingController;
  const p = { nombre: 'Mouse', precio: 45.9, stock: 10 };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ProductoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listar hace GET /api/productos', () => {
    service.listar().subscribe((r) => expect(r.length).toBe(1));
    const req = http.expectOne('/api/productos');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, ...p }]);
  });

  it('crear hace POST con el cuerpo', () => {
    service.crear(p).subscribe();
    const req = http.expectOne('/api/productos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(p);
    req.flush({ id: 1, ...p });
  });

  it('actualizar hace PUT /api/productos/{id}', () => {
    service.actualizar(5, p).subscribe();
    const req = http.expectOne('/api/productos/5');
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 5, ...p });
  });

  it('eliminar hace DELETE /api/productos/{id}', () => {
    service.eliminar(5).subscribe();
    const req = http.expectOne('/api/productos/5');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
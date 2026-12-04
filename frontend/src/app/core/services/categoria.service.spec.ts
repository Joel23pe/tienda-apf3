import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoriaService } from './categoria.service';

describe('CategoriaService', () => {
  let service: CategoriaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CategoriaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listar hace GET /api/categorias', () => {
    service.listar().subscribe();
    const req = http.expectOne('/api/categorias');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, nombre: 'Tecnología' }]);
  });

  it('crear hace POST', () => {
    service.crear({ nombre: 'Hogar' }).subscribe();
    const req = http.expectOne('/api/categorias');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nombre: 'Hogar' });
    req.flush({ id: 2, nombre: 'Hogar' });
  });

  it('actualizar hace PUT y eliminar hace DELETE', () => {
    service.actualizar(3, { nombre: 'X' }).subscribe();
    http.expectOne('/api/categorias/3').flush({});
    service.eliminar(3).subscribe();
    const del = http.expectOne('/api/categorias/3');
    expect(del.request.method).toBe('DELETE');
    del.flush(null);
  });
});
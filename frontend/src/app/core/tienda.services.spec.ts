import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoriaService, ProductoService, VentaService } from './tienda.services';

describe('Servicios de la tienda', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('CategoriaService lista y crea categorías', () => {
    const svc = TestBed.inject(CategoriaService);
    let resultado: unknown;
    svc.listar().subscribe((r) => (resultado = r));
    http.expectOne('/api/categorias').flush([{ id: 1, nombre: 'Bebidas' }]);
    expect(resultado).toEqual([{ id: 1, nombre: 'Bebidas' }]);

    svc.crear({ nombre: 'Snacks' }).subscribe();
    const post = http.expectOne('/api/categorias');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ nombre: 'Snacks' });
    post.flush({ id: 2, nombre: 'Snacks' });
  });

  it('ProductoService envía el texto de búsqueda como parámetro', () => {
    TestBed.inject(ProductoService).buscar('leche').subscribe();
    const req = http.expectOne((r) => r.url === '/api/productos/buscar');
    expect(req.request.params.get('texto')).toBe('leche');
    req.flush([]);
  });

  it('ProductoService pide el stock bajo con el mínimo indicado', () => {
    TestBed.inject(ProductoService).stockBajo(10).subscribe();
    const req = http.expectOne((r) => r.url === '/api/productos/stock-bajo');
    expect(req.request.params.get('minimo')).toBe('10');
    req.flush([]);
  });

  it('VentaService registra una venta con sus detalles', () => {
    TestBed.inject(VentaService).registrar({ detalles: [{ productoId: 1, cantidad: 2 }] }).subscribe();
    const req = http.expectOne('/api/ventas');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.detalles.length).toBe(1);
    req.flush({ id: 9, fecha: '2026-12-04T10:00:00', total: 20, detalles: [] });
  });
});
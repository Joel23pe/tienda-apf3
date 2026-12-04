import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VentaFormComponent } from './venta-form.component';

describe('VentaFormComponent (maestro-detalle)', () => {
  let c: VentaFormComponent;
  let http: HttpTestingController;
  const productos = [
    { id: 1, nombre: 'Mouse', precio: 10, stock: 5 },
    { id: 2, nombre: 'Teclado', precio: 25.5, stock: 2 }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VentaFormComponent],
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()]
    });
    c = TestBed.createComponent(VentaFormComponent).componentInstance;
    http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/productos').flush(productos);
  });

  afterEach(() => http.verify());

  it('inicia con una línea y no es válido hasta elegir producto', () => {
    expect(c.items.length).toBe(1);
    expect(c.form.invalid).toBe(true);
  });

  it('agrega y quita líneas, pero siempre deja al menos una', () => {
    c.agregarLinea();
    expect(c.items.length).toBe(2);
    c.quitarLinea(0);
    c.quitarLinea(0);
    expect(c.items.length).toBe(1);
  });

  it('calcula subtotales y total', () => {
    c.agregarLinea();
    c.items.at(0).patchValue({ productoId: 1, cantidad: 3 });
    c.items.at(1).patchValue({ productoId: 2, cantidad: 2 });
    expect(c.subtotal(0)).toBe(30);
    expect(c.subtotal(1)).toBe(51);
    expect(c.total).toBe(81);
  });

  it('detecta cantidad que excede el stock y no envía', () => {
    c.items.at(0).patchValue({ productoId: 2, cantidad: 5 });
    expect(c.excedeStock(0)).toBe(true);
    c.registrar();
    expect(c.error()).toContain('stock');
    expect(c.guardando()).toBe(false);
  });

  it('envía los items al servicio cuando es válido', () => {
    c.items.at(0).patchValue({ productoId: 1, cantidad: 2 });
    c.registrar();
    const req = http.expectOne('/api/ventas');
    expect(req.request.body).toEqual({ items: [{ productoId: 1, cantidad: 2 }] });
    req.flush({ id: 1 });
  });

  it('muestra el mensaje de error del servidor', () => {
    c.items.at(0).patchValue({ productoId: 1, cantidad: 1 });
    c.registrar();
    http.expectOne('/api/ventas').flush({ error: 'Stock insuficiente' }, { status: 400, statusText: 'Bad Request' });
    expect(c.guardando()).toBe(false);
  });
});
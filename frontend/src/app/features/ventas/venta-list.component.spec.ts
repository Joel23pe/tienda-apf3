import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VentaListComponent } from './venta-list.component';

describe('VentaListComponent (maestro-detalle)', () => {
  const venta = (id: number) => ({
    id, total: 20, fecha: '2026-11-29T10:00:00', usuario: 'admin',
    detalles: [{ id: 1, producto: { id: 1, nombre: 'Mouse', precio: 10, stock: 1 }, cantidad: 2, precioUnitario: 10, subtotal: 20 }]
  });

  it('lista las ventas y despliega el detalle al hacer clic', async () => {
    TestBed.configureTestingModule({
      imports: [VentaListComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    const fixture = TestBed.createComponent(VentaListComponent);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/ventas').flush([venta(1), venta(2)]);
    await fixture.whenStable();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('article.venta').length).toBe(2);
    expect(el.querySelector('table.detalle')).toBeNull();

    fixture.componentInstance.alternar(2);
    fixture.detectChanges();
    expect(el.querySelectorAll('table.detalle').length).toBe(1);
    expect(el.textContent).toContain('Mouse');
    http.verify();
  });
});
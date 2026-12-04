import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductoFilaComponent } from './producto-fila.component';

@Component({
  imports: [ProductoFilaComponent],
  template: `<table><tbody><tr app-producto-fila [producto]="p" [puedeEliminar]="admin"></tr></tbody></table>`
})
class Host {
  p = { id: 1, nombre: 'Mouse', precio: 10, stock: 3 };
  admin = false;
}

describe('ProductoFilaComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [Host], providers: [provideRouter([])] }));

  it('oculta Eliminar si no es admin', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    expect(f.nativeElement.querySelector('.peligro')).toBeNull();
  });

  it('muestra Eliminar si es admin', async () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.admin = true;
    f.changeDetectorRef.detectChanges();
    await f.whenStable();
    expect(f.nativeElement.querySelector('.peligro')).not.toBeNull();
  });
});
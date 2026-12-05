import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoriasPage } from './categorias.page';

describe('CategoriasPage (validación del formulario)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CategoriasPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('rechaza nombres cortos y no envía nada al servidor', () => {
    const fixture = TestBed.createComponent(CategoriasPage);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.ngOnInit();
    http.expectOne('/api/categorias').flush([]);

    fixture.componentInstance.form.setValue({ nombre: 'ab', descripcion: '' });
    fixture.componentInstance.guardar();

    expect(fixture.componentInstance.form.controls.nombre.hasError('minlength')).toBe(true);
    http.expectNone((r) => r.method === 'POST');
  });

  it('envía la categoría cuando el formulario es válido', () => {
    const fixture = TestBed.createComponent(CategoriasPage);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.ngOnInit();
    http.expectOne('/api/categorias').flush([]);

    fixture.componentInstance.form.setValue({ nombre: 'Bebidas', descripcion: 'Gaseosas y jugos' });
    fixture.componentInstance.guardar();

    const post = http.expectOne((r) => r.method === 'POST');
    expect(post.request.body.nombre).toBe('Bebidas');
    post.flush({ id: 1, nombre: 'Bebidas' });
    http.expectOne((r) => r.method === 'GET').flush([{ id: 1, nombre: 'Bebidas' }]);
  });
});
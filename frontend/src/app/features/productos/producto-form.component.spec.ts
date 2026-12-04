import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProductoFormComponent } from './producto-form.component';

describe('ProductoFormComponent (validación del formulario)', () => {
  let c: ProductoFormComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductoFormComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    c = TestBed.createComponent(ProductoFormComponent).componentInstance;
  });

  it('rechaza nombre vacío o de 1 carácter', () => {
    c.form.controls.nombre.setValue('');
    expect(c.form.controls.nombre.hasError('required')).toBe(true);
    c.form.controls.nombre.setValue('a');
    expect(c.form.controls.nombre.hasError('minlength')).toBe(true);
  });

  it('rechaza precio 0 o negativo', () => {
    c.form.controls.precio.setValue(0);
    expect(c.form.controls.precio.hasError('min')).toBe(true);
    c.form.controls.precio.setValue(-5);
    expect(c.form.controls.precio.hasError('min')).toBe(true);
  });

  it('rechaza stock negativo o decimal', () => {
    c.form.controls.stock.setValue(-1);
    expect(c.form.controls.stock.hasError('min')).toBe(true);
    c.form.controls.stock.setValue(2.5);
    expect(c.form.controls.stock.hasError('pattern')).toBe(true);
  });

  it('acepta datos válidos', () => {
    c.form.setValue({ nombre: 'Mouse', precio: 45.9, stock: 10 });
    expect(c.form.valid).toBe(true);
  });
});
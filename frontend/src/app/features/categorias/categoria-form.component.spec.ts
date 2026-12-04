import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CategoriaFormComponent } from './categoria-form.component';

describe('CategoriaFormComponent (validación)', () => {
  let c: CategoriaFormComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CategoriaFormComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    c = TestBed.createComponent(CategoriaFormComponent).componentInstance;
  });

  it('rechaza nombre vacío y de un carácter', () => {
    expect(c.form.invalid).toBe(true);
    c.form.controls.nombre.setValue('a');
    expect(c.form.controls.nombre.hasError('minlength')).toBe(true);
  });

  it('acepta un nombre válido', () => {
    c.form.controls.nombre.setValue('Tecnología');
    expect(c.form.valid).toBe(true);
  });

  it('guardar con formulario inválido marca los campos y no envía', () => {
    c.guardar();
    expect(c.guardando()).toBe(false);
    expect(c.form.controls.nombre.touched).toBe(true);
  });
});
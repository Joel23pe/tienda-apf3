import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../core/models';
import { CategoriaService } from '../core/tienda.services';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule],
  template: `
    <header class="cabecera"><h1>Categorías</h1></header>
    <div class="dos-columnas">
      <section class="panel">
        <h2>Nueva categoría</h2>
        <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          <label>Nombre
            <input formControlName="nombre" />
          </label>
          @if (form.controls.nombre.invalid && form.controls.nombre.touched) {
            <p class="error">El nombre es obligatorio (3 a 50 caracteres).</p>
          }
          <label>Descripción (opcional)
            <textarea formControlName="descripcion" rows="3"></textarea>
          </label>
          @if (mensaje()) { <p class="ok" role="status">{{ mensaje() }}</p> }
          @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
          <button class="btn" type="submit">Guardar categoría</button>
        </form>
      </section>
      <section class="panel">
        <h2>Registradas ({{ categorias().length }})</h2>
        @if (categorias().length === 0) {
          <p class="vacio">Aún no hay categorías. Crea la primera con el formulario.</p>
        } @else {
          <table>
            <thead><tr><th>Nombre</th><th>Descripción</th></tr></thead>
            <tbody>
              @for (c of categorias(); track c.id) {
                <tr><td>{{ c.nombre }}</td><td>{{ c.descripcion || '—' }}</td></tr>
              }
            </tbody>
          </table>
        }
      </section>
    </div>
  `,
})
export class CategoriasPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CategoriaService);

  readonly categorias = signal<Categoria[]>([]);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    descripcion: [''],
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.listar().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: () => this.error.set('No se pudieron cargar las categorías.'),
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.api.crear(this.form.getRawValue()).subscribe({
      next: (c) => {
        this.mensaje.set(`Categoría «${c.nombre}» guardada.`);
        this.form.reset();
        this.cargar();
      },
      error: () => this.error.set('No se pudo guardar la categoría.'),
    });
  }
}
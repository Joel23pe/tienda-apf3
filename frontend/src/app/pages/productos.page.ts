import { HttpErrorResponse } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { Categoria, Producto } from '../core/models';
import { CategoriaService, ProductoService } from '../core/tienda.services';

@Component({
  selector: 'app-productos',
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <header class="cabecera">
      <h1>Productos</h1>
      <p class="resumen">Valor del inventario: <strong>{{ valor() | currency: 'PEN' : 'S/ ' }}</strong></p>
    </header>

    <section class="panel filtros">
      <input type="search" placeholder="Buscar por nombre" [value]="texto()" (input)="buscar($any($event.target).value)" aria-label="Buscar producto" />
      <select (change)="filtrarCategoria($any($event.target).value)" aria-label="Filtrar por categoría">
        <option value="">Todas las categorías</option>
        @for (c of categorias(); track c.id) { <option [value]="c.id">{{ c.nombre }}</option> }
      </select>
      <label class="check"><input type="checkbox" [checked]="soloBajo()" (change)="alternarStockBajo($any($event.target).checked)" /> Solo stock bajo (menos de 10)</label>
    </section>

    <div class="dos-columnas">
      <section class="panel">
        <h2>Listado ({{ productos().length }})</h2>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        @if (productos().length === 0) {
          <p class="vacio">No hay productos que coincidan con el filtro.</p>
        } @else {
          <div class="tabla-scroll">
            <table>
              <thead><tr><th>Producto</th><th>Categoría</th><th class="num">Precio</th><th class="num">Stock</th>@if (auth.esAdmin()) { <th></th> }</tr></thead>
              <tbody>
                @for (p of productos(); track p.id) {
                  <tr>
                    <td>{{ p.nombre }}</td>
                    <td>{{ p.categoria?.nombre || '—' }}</td>
                    <td class="num">{{ p.precio | currency: 'PEN' : 'S/ ' }}</td>
                    <td class="num"><span class="stock" [class.bajo]="p.stock < 10">{{ p.stock }}</span></td>
                    @if (auth.esAdmin()) {
                      <td>
                        <button type="button" class="btn" (click)="editar(p)">Editar</button>
                        <button type="button" class="btn btn-peligro" (click)="eliminar(p)">Eliminar</button>
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>

      <section class="panel">
        <h2>{{ editandoId() === null ? 'Nuevo producto' : 'Editar producto' }}</h2>
        <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
          <label>Nombre <input formControlName="nombre" /></label>
          @if (form.controls.nombre.invalid && form.controls.nombre.touched) { <p class="error">Escribe un nombre (mínimo 2 caracteres).</p> }
          <div class="fila">
            <label>Precio <input type="number" step="0.01" formControlName="precio" /></label>
            <label>Stock <input type="number" formControlName="stock" /></label>
          </div>
          @if ((form.controls.precio.invalid && form.controls.precio.touched) || (form.controls.stock.invalid && form.controls.stock.touched)) {
            <p class="error">El precio debe ser mayor que 0 y el stock no puede ser negativo.</p>
          }
          <label>Categoría
            <select formControlName="categoriaId">
              <option [ngValue]="null">Selecciona una categoría</option>
              @for (c of categorias(); track c.id) { <option [ngValue]="c.id">{{ c.nombre }}</option> }
            </select>
          </label>
          @if (form.controls.categoriaId.invalid && form.controls.categoriaId.touched) { <p class="error">Elige una categoría.</p> }
          <button class="btn" type="submit">{{ editandoId() === null ? 'Guardar producto' : 'Actualizar producto' }}</button>
          @if (editandoId() !== null) {
            <button class="btn" type="button" (click)="cancelar()">Cancelar edición</button>
          }
        </form>
      </section>
    </div>
  `,
})
export class ProductosPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ProductoService);
  private readonly apiCategorias = inject(CategoriaService);
  protected readonly auth = inject(AuthService);

  readonly productos = signal<Producto[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly valor = signal(0);
  readonly error = signal('');
  readonly texto = signal('');
  readonly soloBajo = signal(false);
  readonly editandoId = signal<number | null>(null);

  readonly form = this.fb.group({
    nombre: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    precio: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0.01)]),
    stock: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    categoriaId: this.fb.control<number | null>(null, Validators.required),
  });

  ngOnInit(): void {
    this.apiCategorias.listar().subscribe((c) => this.categorias.set(c));
    this.cargar();
  }

  private mostrar = (lista: Producto[]) => {
    this.error.set('');
    this.productos.set(lista);
  };
  private fallo = () => this.error.set('No se pudo cargar la lista de productos.');

  cargar(): void {
    this.api.listar().subscribe({ next: this.mostrar, error: this.fallo });
    this.api.valorInventario().subscribe((v) => this.valor.set(v));
  }

  buscar(texto: string): void {
    this.texto.set(texto);
    this.soloBajo.set(false);
    if (texto.trim() === '') return this.cargar();
    this.api.buscar(texto.trim()).subscribe({ next: this.mostrar, error: this.fallo });
  }

  filtrarCategoria(id: string): void {
    if (!id) return this.cargar();
    this.api.porCategoria(Number(id)).subscribe({ next: this.mostrar, error: this.fallo });
  }

  alternarStockBajo(activo: boolean): void {
    this.soloBajo.set(activo);
    if (!activo) return this.cargar();
    this.api.stockBajo(10).subscribe({ next: this.mostrar, error: this.fallo });
  }

  editar(p: Producto): void {
    if (p.id == null) return;
    this.error.set('');
    this.editandoId.set(p.id);
    this.form.reset({
      nombre: p.nombre,
      precio: Number(p.precio),
      stock: p.stock,
      categoriaId: p.categoria?.id ?? null,
    });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', precio: 0, stock: 0, categoriaId: null });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const producto: Producto = { nombre: v.nombre, precio: v.precio, stock: v.stock, categoria: { id: v.categoriaId!, nombre: '' } };
    const id = this.editandoId();
    const peticion = id === null ? this.api.crear(producto) : this.api.actualizar(id, producto);
    peticion.subscribe({
      next: () => {
        this.error.set('');
        this.cancelar();
        this.cargar();
      },
      error: () => this.error.set('No se pudo guardar el producto.'),
    });
  }

  eliminar(p: Producto): void {
    if (p.id == null) return;
    this.api.eliminar(p.id).subscribe({
      next: () => {
        this.error.set('');
        this.cargar();
      },
      error: (e: HttpErrorResponse) => {
        if (e.status === 409) {
          this.error.set('No se puede eliminar: el producto tiene ventas registradas.');
        } else if (e.status === 403) {
          this.error.set('No tienes permiso para eliminar este producto.');
        } else {
          this.error.set('No se pudo eliminar el producto.');
        }
      },
    });
  }
}

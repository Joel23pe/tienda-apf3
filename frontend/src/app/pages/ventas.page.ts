import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DetalleVenta, Producto, Venta } from '../core/models';
import { ProductoService, VentaService } from '../core/tienda.services';

@Component({
  selector: 'app-ventas',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
  template: `
    <header class="cabecera"><h1>Ventas</h1></header>

    <div class="maestro-detalle">
      <section class="panel">
        <h2>Historial ({{ ventas().length }})</h2>
        @if (ventas().length === 0) {
          <p class="vacio">Todavía no hay ventas. Registra la primera abajo.</p>
        } @else {
          <ul class="lista-ventas">
            @for (v of ventas(); track v.id) {
              <li>
                <button type="button" [class.activo]="v.id === seleccionId()" (click)="seleccionId.set(v.id)">
                  <span>Venta #{{ v.id }}<small>{{ v.fecha | date: 'dd/MM/yyyy HH:mm' }}</small></span>
                  <strong>{{ v.total | currency: 'PEN' : 'S/ ' }}</strong>
                </button>
              </li>
            }
          </ul>
        }
      </section>

      <section class="panel ticket" aria-live="polite">
        @if (seleccion(); as v) {
          <h2>Ticket #{{ v.id }}</h2>
          <p class="ticket-fecha">{{ v.fecha | date: 'dd/MM/yyyy HH:mm' }}</p>
          <table>
            <thead><tr><th>Producto</th><th class="num">Cant.</th><th class="num">P. unit.</th><th class="num">Subtotal</th></tr></thead>
            <tbody>
              @for (d of v.detalles; track $index) {
                <tr>
                  <td>{{ d.producto?.nombre || 'Producto' }}</td>
                  <td class="num">{{ d.cantidad }}</td>
                  <td class="num">{{ d.precioUnitario | currency: 'PEN' : 'S/ ' }}</td>
                  <td class="num">{{ subtotal(d) | currency: 'PEN' : 'S/ ' }}</td>
                </tr>
              }
            </tbody>
          </table>
          <p class="ticket-total"><span>Total</span><strong>{{ v.total | currency: 'PEN' : 'S/ ' }}</strong></p>
        } @else {
          <p class="vacio">Elige una venta de la lista para ver su detalle.</p>
        }
      </section>
    </div>

    <section class="panel">
      <h2>Registrar venta</h2>
      <form [formGroup]="form" (ngSubmit)="registrar()" novalidate>
        <div formArrayName="lineas">
          @for (l of lineas.controls; track $index; let i = $index) {
            <div class="fila linea" [formGroupName]="i">
              <label>Producto
                <select formControlName="productoId">
                  <option [ngValue]="null">Selecciona un producto</option>
                  @for (p of productos(); track p.id) { <option [ngValue]="p.id">{{ p.nombre }} (stock {{ p.stock }})</option> }
                </select>
              </label>
              <label>Cantidad <input type="number" formControlName="cantidad" min="1" /></label>
              <button type="button" class="btn btn-ghost" (click)="quitarLinea(i)" [disabled]="lineas.length === 1">Quitar</button>
            </div>
          }
        </div>
        @if (form.touched && form.invalid) { <p class="error">Cada línea necesita un producto y una cantidad de al menos 1.</p> }
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <div class="acciones">
          <button type="button" class="btn btn-ghost" (click)="agregarLinea()">Agregar producto</button>
          <button type="submit" class="btn">Registrar venta</button>
        </div>
      </form>
    </section>
  `,
})
export class VentasPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(VentaService);
  private readonly apiProductos = inject(ProductoService);

  readonly ventas = signal<Venta[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly seleccionId = signal<number | null>(null);
  readonly error = signal('');
  readonly seleccion = computed(() => this.ventas().find((v) => v.id === this.seleccionId()) ?? null);

  readonly form = this.fb.group({ lineas: this.fb.array([this.nuevaLinea()]) });

  get lineas(): FormArray {
    return this.form.controls.lineas;
  }

  private nuevaLinea() {
    return this.fb.group({
      productoId: this.fb.control<number | null>(null, Validators.required),
      cantidad: this.fb.nonNullable.control(1, [Validators.required, Validators.min(1)]),
    });
  }

  ngOnInit(): void {
    this.apiProductos.listar().subscribe((p) => this.productos.set(p));
    this.cargar();
  }

  cargar(elegir?: number): void {
    this.api.listar().subscribe({
      next: (lista) => {
        const ordenada = [...lista].sort((a, b) => b.id - a.id);
        this.ventas.set(ordenada);
        this.seleccionId.set(elegir ?? this.seleccionId() ?? ordenada[0]?.id ?? null);
      },
      error: () => this.error.set('No se pudo cargar el historial de ventas.'),
    });
  }

  subtotal(d: DetalleVenta): number {
    return d.subtotal ?? d.cantidad * (d.precioUnitario ?? 0);
  }

  agregarLinea(): void {
    this.lineas.push(this.nuevaLinea());
  }

  quitarLinea(i: number): void {
    if (this.lineas.length > 1) this.lineas.removeAt(i);
  }

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    const detalles = this.lineas.getRawValue().map((l) => ({ productoId: l.productoId as number, cantidad: l.cantidad as number }));
    this.api.registrar({ detalles }).subscribe({
      next: (v) => {
        this.lineas.clear();
        this.lineas.push(this.nuevaLinea());
        this.form.markAsUntouched();
        this.apiProductos.listar().subscribe((p) => this.productos.set(p));
        this.cargar(v.id);
      },
      error: () => this.error.set('No se pudo registrar la venta. Revisa el stock disponible.'),
    });
  }
}
import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Producto } from '../../core/models/models';
import { ProductoService } from '../../core/services/producto.service';
import { VentaService } from '../../core/services/venta.service';
import { AlertaComponent } from '../../shared/alerta/alerta.component';

/** Formulario MAESTRO-DETALLE: la venta es el maestro y cada línea (producto + cantidad) un FormGroup dentro del FormArray. */
@Component({
  selector: 'app-venta-form',
  imports: [ReactiveFormsModule, RouterLink, AlertaComponent, CurrencyPipe],
  templateUrl: './venta-form.component.html',
  styleUrl: './venta-form.component.scss'
})
export class VentaFormComponent {
  private fb = inject(FormBuilder);
  private ventas = inject(VentaService);
  private productosService = inject(ProductoService);
  private router = inject(Router);

  productos = signal<Producto[]>([]);
  error = signal('');
  guardando = signal(false);

  form = this.fb.nonNullable.group({
    items: this.fb.array([this.nuevaLinea()])
  });

  constructor() {
    this.productosService.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: (e: Error) => this.error.set(e.message)
    });
  }

  get items() {
    return this.form.controls.items as FormArray;
  }

  private nuevaLinea() {
    return this.fb.nonNullable.group({
      productoId: [0, [Validators.required, Validators.min(1)]],
      cantidad: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]]
    });
  }

  agregarLinea() {
    this.items.push(this.nuevaLinea());
  }

  quitarLinea(i: number) {
    if (this.items.length > 1) this.items.removeAt(i);
  }

  productoDe(i: number): Producto | undefined {
    const id = Number(this.items.at(i).value.productoId);
    return this.productos().find((p) => p.id === id);
  }

  subtotal(i: number): number {
    const p = this.productoDe(i);
    return p ? p.precio * (Number(this.items.at(i).value.cantidad) || 0) : 0;
  }

  get total(): number {
    return this.items.controls.reduce((acc, _c, i) => acc + this.subtotal(i), 0);
  }

  excedeStock(i: number): boolean {
    const p = this.productoDe(i);
    return !!p && (Number(this.items.at(i).value.cantidad) || 0) > p.stock;
  }

  invalida(i: number, campo: 'productoId' | 'cantidad') {
    const c = this.items.at(i).get(campo)!;
    return c.invalid && (c.touched || c.dirty);
  }

  registrar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const algunaExcede = this.items.controls.some((_c, i) => this.excedeStock(i));
    if (algunaExcede) {
      this.error.set('La cantidad de una línea supera el stock disponible.');
      return;
    }
    this.guardando.set(true);
    this.error.set('');
    const items = this.items.value.map((l: { productoId: number; cantidad: number }) => ({
      productoId: Number(l.productoId),
      cantidad: Number(l.cantidad)
    }));
    this.ventas.registrar(items).subscribe({
      next: () => this.router.navigate(['/ventas']),
      error: (e: Error) => {
        this.error.set(e.message);
        this.guardando.set(false);
      }
    });
  }
}
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Venta } from '../../core/models/models';
import { VentaService } from '../../core/services/venta.service';
import { AlertaComponent } from '../../shared/alerta/alerta.component';

/** Vista MAESTRO-DETALLE: cada fila es una venta (maestro) y se despliega con sus líneas (detalle). */
@Component({
  selector: 'app-venta-list',
  imports: [RouterLink, AlertaComponent, CurrencyPipe, DatePipe],
  templateUrl: './venta-list.component.html',
  styleUrl: './venta-list.component.scss'
})
export class VentaListComponent {
  private service = inject(VentaService);

  ventas = signal<Venta[]>([]);
  abierta = signal<number | null>(null);
  error = signal('');
  cargando = signal(true);

  constructor() {
    this.service.listar().subscribe({
      next: (data) => {
        this.ventas.set([...data].sort((a, b) => b.id - a.id));
        this.cargando.set(false);
      },
      error: (e: Error) => {
        this.error.set(e.message);
        this.cargando.set(false);
      }
    });
  }

  alternar(id: number) {
    this.abierta.set(this.abierta() === id ? null : id);
  }
}
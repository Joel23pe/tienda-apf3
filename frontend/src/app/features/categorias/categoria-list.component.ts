import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Categoria } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { AlertaComponent } from '../../shared/alerta/alerta.component';

@Component({
  selector: 'app-categoria-list',
  imports: [RouterLink, AlertaComponent],
  templateUrl: './categoria-list.component.html',
  styleUrl: './categoria-list.component.scss'
})
export class CategoriaListComponent {
  private service = inject(CategoriaService);
  auth = inject(AuthService);

  categorias = signal<Categoria[]>([]);
  error = signal('');
  cargando = signal(true);

  constructor() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.service.listar().subscribe({
      next: (data) => {
        this.categorias.set(data);
        this.cargando.set(false);
      },
      error: (e: Error) => {
        this.error.set(e.message);
        this.cargando.set(false);
      }
    });
  }

  eliminar(c: Categoria) {
    if (!c.id || !confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    this.error.set('');
    this.service.eliminar(c.id).subscribe({
      next: () => this.cargar(),
      error: (e: Error) => this.error.set(e.message)
    });
  }
}
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.autenticado()) {
      <div class="shell">
        <aside class="sidebar">
          <a class="brand" routerLink="/productos">Tienda<span>APF3</span></a>
          <nav aria-label="Principal">
            <a routerLink="/productos" routerLinkActive="activo">Productos</a>
            <a routerLink="/categorias" routerLinkActive="activo">Categorías</a>
            <a routerLink="/ventas" routerLinkActive="activo">Ventas</a>
          </nav>
          <div class="usuario">
            <strong>{{ auth.sesion()?.username }}</strong>
            <small>{{ auth.esAdmin() ? 'Administrador' : 'Usuario' }}</small>
            <button type="button" class="btn btn-ghost" (click)="salir()">Cerrar sesión</button>
          </div>
        </aside>
        <main class="contenido"><router-outlet /></main>
      </div>
    } @else {
      <router-outlet />
    }
  `,
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  salir(): void {
    this.auth.logout().subscribe({
      complete: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}
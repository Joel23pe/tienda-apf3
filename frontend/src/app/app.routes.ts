import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'productos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/productos/producto-list.component').then((m) => m.ProductoListComponent)
  },
  {
    path: 'productos/nuevo',
    canActivate: [authGuard],
    loadComponent: () => import('./features/productos/producto-form.component').then((m) => m.ProductoFormComponent)
  },
  {
    path: 'productos/:id/editar',
    canActivate: [authGuard],
    loadComponent: () => import('./features/productos/producto-form.component').then((m) => m.ProductoFormComponent)
  },
  {
    path: 'categorias',
    canActivate: [authGuard],
    loadComponent: () => import('./features/categorias/categoria-list.component').then((m) => m.CategoriaListComponent)
  },
  {
    path: 'categorias/nueva',
    canActivate: [authGuard],
    loadComponent: () => import('./features/categorias/categoria-form.component').then((m) => m.CategoriaFormComponent)
  },
  {
    path: 'categorias/:id/editar',
    canActivate: [authGuard],
    loadComponent: () => import('./features/categorias/categoria-form.component').then((m) => m.CategoriaFormComponent)
  },
  {
    path: 'ventas',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ventas/venta-list.component').then((m) => m.VentaListComponent)
  },
  {
    path: 'ventas/nueva',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ventas/venta-form.component').then((m) => m.VentaFormComponent)
  },
  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: '**', redirectTo: 'productos' }
];
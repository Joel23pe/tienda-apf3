import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Categoria, NuevaVenta, Producto, Venta } from './models';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private readonly http = inject(HttpClient);

  listar(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/api/categorias');
  }

  crear(categoria: Categoria): Observable<Categoria> {
    return this.http.post<Categoria>('/api/categorias', categoria);
  }
}

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly http = inject(HttpClient);

  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>('/api/productos');
  }

  buscar(texto: string): Observable<Producto[]> {
    return this.http.get<Producto[]>('/api/productos/buscar', { params: new HttpParams().set('texto', texto) });
  }

  porCategoria(id: number): Observable<Producto[]> {
    return this.http.get<Producto[]>(`/api/productos/categoria/${id}`);
  }

  stockBajo(minimo: number): Observable<Producto[]> {
    return this.http.get<Producto[]>('/api/productos/stock-bajo', {
      params: new HttpParams().set('minimo', minimo),
    });
  }

  valorInventario(): Observable<number> {
    return this.http
      .get<{ valorTotal: number }>('/api/productos/valor-inventario')
      .pipe(map((r) => Number(r.valorTotal ?? 0)));
  }

  crear(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>('/api/productos', producto);
  }

  actualizar(id: number, producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(`/api/productos/${id}`, producto);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`/api/productos/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class VentaService {
  private readonly http = inject(HttpClient);

  listar(): Observable<Venta[]> {
    return this.http.get<Venta[]>('/api/ventas');
  }

  registrar(venta: NuevaVenta): Observable<Venta> {
    return this.http.post<Venta>('/api/ventas', venta);
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Categoria } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpClient);
  private url = '/api/categorias';

  listar() { return this.http.get<Categoria[]>(this.url); }
  obtener(id: number) { return this.http.get<Categoria>(`${this.url}/${id}`); }
  crear(c: Categoria) { return this.http.post<Categoria>(this.url, c); }
  actualizar(id: number, c: Categoria) { return this.http.put<Categoria>(`${this.url}/${id}`, c); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
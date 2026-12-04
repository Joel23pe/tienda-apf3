import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ItemVentaRequest, Venta } from '../models/models';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private http = inject(HttpClient);
  private url = '/api/ventas';

  listar() { return this.http.get<Venta[]>(this.url); }
  registrar(items: ItemVentaRequest[]) { return this.http.post<Venta>(this.url, { items }); }
}
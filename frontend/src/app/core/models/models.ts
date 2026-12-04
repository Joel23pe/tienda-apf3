export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface Categoria {
  id?: number;
  nombre: string;
}

export interface ItemVentaRequest {
  productoId: number;
  cantidad: number;
}

export interface DetalleVenta {
  id: number;
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

/** Maestro: cabecera de la venta. Detalle: lista de líneas (detalles). */
export interface Venta {
  id: number;
  total: number;
  fecha: string;
  usuario: string;
  detalles: DetalleVenta[];
}
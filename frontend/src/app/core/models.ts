export interface Categoria {
  id?: number;
  nombre: string;
  descripcion?: string;
}

export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria?: Categoria | null;
}

export interface DetalleVenta {
  producto?: { id: number; nombre: string };
  cantidad: number;
  precioUnitario?: number;
  subtotal?: number;
}

export interface Venta {
  id: number;
  fecha: string;
  total: number;
  detalles: DetalleVenta[];
}

export interface NuevaVenta {
  detalles: { productoId: number; cantidad: number }[];
}

export interface Sesion {
  token: string;
  username: string;
  roles: string[];
}
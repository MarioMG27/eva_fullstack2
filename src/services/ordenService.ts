import type { CartItem } from '../types';

export interface DetalleOrdenApi {
  id?: number;
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface OrdenApi {
  id?: number;
  usuarioId: number;
  total: number;
  estado: string;
  metodoPago: string;
  direccionEnvio?: string;
  fechaOrden?: string;
  detalles: DetalleOrdenApi[];
}

const API_ORDENES_URL = 'http://localhost:8086/api/ordenes';

export const ordenService = {
  // POST: Registrar una nueva orden de compra en MySQL
  crearOrden: async (datos: {
    usuarioId: number;
    total: number;
    metodoPago: string;
    direccionEnvio?: string;
    items: CartItem[];
  }): Promise<OrdenApi> => {
    const payload: OrdenApi = {
      usuarioId: datos.usuarioId,
      total: Math.round(datos.total),
      estado: 'pagada',
      metodoPago: datos.metodoPago,
      direccionEnvio: datos.direccionEnvio?.trim() || 'Retiro en clínica veterinaria',
      detalles: datos.items.map((item) => {
        const precio = Math.round(item.product.precio);
        return {
          productoId: item.product.id,
          nombreProducto: item.product.nombre,
          cantidad: item.cantidad,
          precioUnitario: precio,
          subtotal: precio * item.cantidad,
        };
      }),
    };

    const respuesta = await fetch(API_ORDENES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al registrar la orden`);
    }

    return await respuesta.json();
  },

  // GET: Obtener historial de compras de un usuario
  obtenerOrdenesPorUsuario: async (usuarioId: number): Promise<OrdenApi[]> => {
    const respuesta = await fetch(`${API_ORDENES_URL}/usuario/${usuarioId}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener historial de órdenes`);
    }
    return await respuesta.json();
  },
};
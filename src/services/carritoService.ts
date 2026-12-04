// src/services/carritoService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse } from '../types/api';

export type ProductoOrden = {
  wooCommerceId: number;
  cantidad: number;
};

export type DatosPacienteOrden = {
  nombre?: string;
  email?: string;
};

type DatosOrden = {
  urlPago?: string;
};

type SolicitudOrden = {
  productos: ProductoOrden[];
  paciente: DatosPacienteOrden;
};

export const carritoService = {
  /**
   * ✅ Crear una orden en WooCommerce con los suplementos que el paciente eligió
   * POST /api/carrito/orden
   */
  crearOrden: async (
    productos: ProductoOrden[],
    paciente: DatosPacienteOrden
  ): Promise<ApiResponse<DatosOrden>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: SolicitudOrden = { productos, paciente };

      const response = await fetch(`${API_URL}/carrito/orden`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json() as ApiResponse<DatosOrden>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear la orden');
      }

      return data;

    } catch (error) {
      console.error('carritoService.crearOrden', error);
      throw error;
    }
  },
};
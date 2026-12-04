// src/services/mentalHealthService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse, Identificador } from '../types/api';

export type SaludMentalGuardada = {
  id?: Identificador;
  paciente_id?: Identificador;
  opciones_seleccionadas?: string[];
  otro_riesgo?: string;
};

type SaludMentalRequest = {
  opcionesSeleccionadas: string[];
  otroRiesgo: string;
};

export const mentalHealthService = {
  /**
   * ✅ Guardar factores de riesgo/mental del paciente
   * POST /api/salud-mental
   */
  guardarSaludMental: async (
    opcionesSeleccionadas: string[],
    otroRiesgo: string
  ): Promise<ApiResponse<SaludMentalGuardada>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: SaludMentalRequest = {
        opcionesSeleccionadas: opcionesSeleccionadas || [],
        otroRiesgo: otroRiesgo || '',
      };

      const response = await fetch(`${API_URL}/salud-mental`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      const data = await response.json() as ApiResponse<SaludMentalGuardada>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar salud mental');
      }

      return data;
      
    } catch (error) {
      console.error('mentalHealthService.guardarSaludMental', error);
      throw error;
    }
  },

  /**
   * ✅ Obtener salud mental del paciente
   * GET /api/salud-mental
   */
  obtenerSaludMental: async (): Promise<ApiResponse<SaludMentalGuardada[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/salud-mental`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json() as ApiResponse<SaludMentalGuardada[]>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener salud mental');
      }

      return data;
      
    } catch (error) {
      console.error('mentalHealthService.obtenerSaludMental', error);
      throw error;
    }
  },

  /**
   * ✅ Obtener salud mental por ID
   * GET /api/salud-mental/:id
   */
  obtenerSaludMentalPorId: async (id: Identificador): Promise<ApiResponse<SaludMentalGuardada>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/salud-mental/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json() as ApiResponse<SaludMentalGuardada>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener salud mental');
      }

      return data;
      
    } catch (error) {
      console.error('mentalHealthService.obtenerSaludMentalPorId', error);
      throw error;
    }
  },

  /**
   * ✅ Actualizar salud mental
   * PUT /api/salud-mental/:id
   */
  actualizarSaludMental: async (
    id: Identificador,
    opcionesSeleccionadas: string[],
    otroRiesgo: string
  ): Promise<ApiResponse<SaludMentalGuardada>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: SaludMentalRequest = {
        opcionesSeleccionadas: opcionesSeleccionadas || [],
        otroRiesgo: otroRiesgo || '',
      };
      
      const response = await fetch(`${API_URL}/salud-mental/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      const data = await response.json() as ApiResponse<SaludMentalGuardada>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar salud mental');
      }

      return data;
      
    } catch (error) {
      console.error('mentalHealthService.actualizarSaludMental', error);
      throw error;
    }
  },

  /**
   * ✅ Eliminar salud mental
   * DELETE /api/salud-mental/:id
   */
  eliminarSaludMental: async (id: Identificador): Promise<ApiResponse<unknown>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/salud-mental/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json() as ApiResponse<unknown>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al eliminar salud mental');
      }

      return data;
      
    } catch (error) {
      console.error('mentalHealthService.eliminarSaludMental', error);
      throw error;
    }
  },
};
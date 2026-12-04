// src/services/habitsService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse, Identificador } from '../types/api';

export type HabitoGuardado = {
  id?: Identificador;
  paciente_id?: Identificador;
  opciones_seleccionadas?: string[];
  otro_habito?: string;
};

type HabitoRequest = {
  opcionesSeleccionadas: string[];
  otroHabito: string;
};

export const habitsService = {
  /**
   * ✅ Guardar hábitos del paciente
   * POST /api/habitos
   */
  guardarHabitos: async (
    opcionesSeleccionadas: string[],
    otroHabito: string
  ): Promise<ApiResponse<HabitoGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: HabitoRequest = {
        opcionesSeleccionadas: opcionesSeleccionadas || [],
        otroHabito: otroHabito || '',
      };

      const response = await fetch(`${API_URL}/habitos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      const data = await response.json() as ApiResponse<HabitoGuardado>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar hábitos');
      }

      return data;
      
    } catch (error) {
      console.error('habitsService.guardarHabitos', error);
      throw error;
    }
  },

  /**
   * ✅ Obtener hábitos del paciente
   * GET /api/habitos
   */
  obtenerHabitos: async (): Promise<ApiResponse<HabitoGuardado[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/habitos`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json() as ApiResponse<HabitoGuardado[]>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener hábitos');
      }

      return data;
      
    } catch (error) {
      console.error('habitsService.obtenerHabitos', error);
      throw error;
    }
  },

  /**
   * ✅ Obtener hábito por ID
   * GET /api/habitos/:id
   */
  obtenerHabitoPorId: async (id: Identificador): Promise<ApiResponse<HabitoGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/habitos/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json() as ApiResponse<HabitoGuardado>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener hábito');
      }

      return data;
      
    } catch (error) {
      console.error('habitsService.obtenerHabitoPorId', error);
      throw error;
    }
  },

  /**
   * ✅ Actualizar hábito
   * PUT /api/habitos/:id
   */
  actualizarHabito: async (
    id: Identificador,
    opcionesSeleccionadas: string[],
    otroHabito: string
  ): Promise<ApiResponse<HabitoGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: HabitoRequest = {
        opcionesSeleccionadas: opcionesSeleccionadas || [],
        otroHabito: otroHabito || '',
      };
      
      const response = await fetch(`${API_URL}/habitos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      const data = await response.json() as ApiResponse<HabitoGuardado>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar hábito');
      }

      return data;
      
    } catch (error) {
      console.error('habitsService.actualizarHabito', error);
      throw error;
    }
  },

  /**
   * ✅ Eliminar hábito
   * DELETE /api/habitos/:id
   */
  eliminarHabito: async (id: Identificador): Promise<ApiResponse<unknown>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/habitos/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json() as ApiResponse<unknown>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al eliminar hábito');
      }

      return data;
      
    } catch (error) {
      console.error('habitsService.eliminarHabito', error);
      throw error;
    }
  },
};
// src/services/sintomaService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse, Identificador } from '../types/api';

export type SintomaGuardado = {
  id?: Identificador;
  paciente_id?: Identificador;
  opciones_seleccionadas?: string[];
  otra_enfermedad?: string;
};

type SintomaRequest = {
  opcionesSeleccionadas: string[];
  otraEnfermedad: string;
};

export const sintomaService = {
  // ✅ Guardar síntomas del paciente
  guardarSintomas: async (
    sintomas: string[],
    otroSintoma: string
  ): Promise<ApiResponse<SintomaGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: SintomaRequest = {
        opcionesSeleccionadas: sintomas,
        otraEnfermedad: otroSintoma || '',
      };

      const response = await fetch(`${API_URL}/sintomas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      const data = await response.json() as ApiResponse<SintomaGuardado>;
      return data;
    } catch (error) {
      console.error('sintomaService.guardarSintomas', error);
      throw error;
    }
  },

  // ✅ Obtener síntomas del paciente
  obtenerSintomas: async (): Promise<ApiResponse<SintomaGuardado[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/sintomas`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await response.json() as ApiResponse<SintomaGuardado[]>;
    } catch (error) {
      console.error('sintomaService.obtenerSintomas', error);
      throw error;
    }
  },

  // ✅ Obtener síntoma por ID
  obtenerSintomaPorId: async (id: Identificador): Promise<ApiResponse<SintomaGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/sintomas/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await response.json() as ApiResponse<SintomaGuardado>;
    } catch (error) {
      console.error('sintomaService.obtenerSintomaPorId', error);
      throw error;
    }
  },

  // ✅ Actualizar síntoma
  actualizarSintoma: async (
    id: Identificador,
    sintomas: string[],
    otroSintoma: string
  ): Promise<ApiResponse<SintomaGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: SintomaRequest = {
        opcionesSeleccionadas: sintomas,
        otraEnfermedad: otroSintoma || '',
      };
      
      const response = await fetch(`${API_URL}/sintomas/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      return await response.json() as ApiResponse<SintomaGuardado>;
    } catch (error) {
      console.error('sintomaService.actualizarSintoma', error);
      throw error;
    }
  },

  // ✅ Eliminar síntoma
  eliminarSintoma: async (id: Identificador): Promise<ApiResponse<unknown>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/sintomas/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await response.json() as ApiResponse<unknown>;
    } catch (error) {
      console.error('sintomaService.eliminarSintoma', error);
      throw error;
    }
  },
};
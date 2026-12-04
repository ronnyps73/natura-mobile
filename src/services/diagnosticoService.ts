// src/services/diagnosticoService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse, Identificador } from '../types/api';

export type DiagnosticoGuardado = {
  id?: Identificador;
  paciente_id?: Identificador;
  opciones_seleccionadas?: string[];
  otra_enfermedad?: string;
};

type DiagnosticoRequest = {
  opcionesSeleccionadas: string[];
  otraEnfermedad: string;
};

export const diagnosticoService = {
  // ✅ Guardar diagnósticos del paciente
  guardarDiagnosticos: async (
    diagnosticos: string[],
    otraEnfermedad: string
  ): Promise<ApiResponse<DiagnosticoGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const request: DiagnosticoRequest = {
        opcionesSeleccionadas: diagnosticos,
        otraEnfermedad: otraEnfermedad || '',
      };

      const response = await fetch(`${API_URL}/diagnosticos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });
      
      return await response.json() as ApiResponse<DiagnosticoGuardado>;
    } catch (error) {
      console.error('diagnosticoService.guardarDiagnosticos', error);
      throw error;
    }
  },

  // ✅ Obtener diagnósticos del paciente
  obtenerDiagnosticos: async (): Promise<ApiResponse<DiagnosticoGuardado[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const response = await fetch(`${API_URL}/diagnosticos`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await response.json() as ApiResponse<DiagnosticoGuardado[]>;
    } catch (error) {
      console.error('diagnosticoService.obtenerDiagnosticos', error);
      throw error;
    }
  },
};
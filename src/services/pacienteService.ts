// src/services/pacienteService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse, Identificador } from '../types/api';

export type PerfilPaciente = {
  id?: Identificador;
  paciente_id?: Identificador;
  nombre?: string | null;
  edad?: number | null;
  peso?: number | null;
  altura?: number | null;
  genero?: string | null;
  email?: string | null;
  alergias?: string | null;
  medicamentos_actuales?: string | null;
  enfermedades_cronicas?: string | null;
};

export type ActualizarPerfilRequest = {
  nombre: string;
  edad: number;
  peso: number;
  altura: number;
  genero: 'masculino' | 'femenino';
  alergias?: string;
  medicamentos_actuales?: string;
  enfermedades_cronicas?: string;
};

type ActualizarPerfilData = Partial<PerfilPaciente> & {
  paciente?: PerfilPaciente;
};

export const pacienteService = {
  // ✅ Obtener perfil del paciente
  getPerfil: async (): Promise<ApiResponse<PerfilPaciente>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const response = await fetch(`${API_URL}/pacientes/perfil`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return await response.json() as ApiResponse<PerfilPaciente>;
    } catch (error) {
      console.error('pacienteService.getPerfil', error);
      throw error;
    }
  },

  // ✅ Actualizar perfil del paciente
  actualizarPerfil: async (
    data: ActualizarPerfilRequest
  ): Promise<ApiResponse<ActualizarPerfilData>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const response = await fetch(`${API_URL}/pacientes/perfil`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      return await response.json() as ApiResponse<ActualizarPerfilData>;
    } catch (error) {
      console.error('pacienteService.actualizarPerfil', error);
      throw error;
    }
  },

  // ✅ Obtener estadísticas
  getEstadisticas: async (): Promise<ApiResponse<Record<string, unknown>>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const response = await fetch(`${API_URL}/pacientes/estadisticas`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return await response.json() as ApiResponse<Record<string, unknown>>;
    } catch (error) {
      console.error('pacienteService.getEstadisticas', error);
      throw error;
    }
  },
};
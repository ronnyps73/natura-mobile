// src/services/laboratorioService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiResponse, ArchivoLocal, CamposFormulario, Identificador } from '../types/api';
import { agregarArchivoNativo } from './formData';

export type LaboratorioRequest = {
  paciente_id: Identificador;
  tipo_examen: string;
  observacion: string;
  resultados: Record<string, unknown>;
  estado: string;
};

type LaboratorioGuardado = {
  id?: Identificador;
};

export const laboratorioService = {
  // ✅ GUARDAR LABORATORIO (JSON)
  guardarLaboratorio: async (
    data: LaboratorioRequest
  ): Promise<ApiResponse<LaboratorioGuardado>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      
      const response = await fetch(`${API_URL}/laboratorios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // 👈 JSON, NO FormData
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      
      const result = await response.json() as ApiResponse<LaboratorioGuardado>;
      return result;
    } catch (error) {
      console.error('laboratorioService.guardarLaboratorio', error);
      throw error;
    }
  },

  // ✅ SUBIR ARCHIVOS (FormData)
  subirArchivos: async (
    files: ArchivoLocal[],
    datos: CamposFormulario
  ): Promise<ApiResponse<unknown[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const formData = new FormData();
      
      files.forEach((file, index) => {
        agregarArchivoNativo(formData, 'archivos', {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: file.name || `archivo_${index}.jpg`,
        });
      });
      
      Object.keys(datos).forEach(key => {
        if (datos[key] !== null && datos[key] !== undefined) {
          formData.append(key, String(datos[key]));
        }
      });

      const response = await fetch(`${API_URL}/archivos/multiple`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      return await response.json() as ApiResponse<unknown[]>;
    } catch (error) {
      console.error('laboratorioService.subirArchivos', error);
      throw error;
    }
  },
};
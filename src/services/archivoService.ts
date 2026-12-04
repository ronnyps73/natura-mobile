// src/services/archivoService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import { Platform } from 'react-native';
import type { ApiResponse, ArchivoLocal, CamposFormulario } from '../types/api';
import { agregarArchivoNativo } from './formData';

export const archivoService = {
  subirMultiplesArchivos: async (
    files: ArchivoLocal[],
    datos: CamposFormulario = {}
  ): Promise<ApiResponse<unknown[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      const formData = new FormData();
      
      for (const [index, file] of files.entries()) {
        const name = file.name || `archivo_${index}.jpg`;
        if (Platform.OS === 'web') {
          // En web el uri es blob:/data:, hay que convertirlo a Blob real
          const blob = file.file || (await (await fetch(file.uri)).blob());
          formData.append('archivos', blob, name);
        } else {
          agregarArchivoNativo(formData, 'archivos', {
            uri: file.uri,
            type: file.type || 'image/jpeg',
            name,
          });
        }
      }
      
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
      console.error('archivoService.subirMultiplesArchivos', error);
      throw error;
    }
  },
};
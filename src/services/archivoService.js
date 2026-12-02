// src/services/archivoService.js
import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const archivoService = {
  subirMultiplesArchivos: async (files, datos = {}) => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      const formData = new FormData();
      
      for (const [index, file] of files.entries()) {
        const name = file.name || `archivo_${index}.jpg`;
        if (Platform.OS === 'web') {
          // En web el uri es blob:/data:, hay que convertirlo a Blob real
          const blob = file.file || (await (await fetch(file.uri)).blob());
          formData.append('archivos', blob, name);
        } else {
          formData.append('archivos', {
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
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error en subirMultiplesArchivos:', error);
      throw error;
    }
  },
};
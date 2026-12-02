// src/services/iaService.js
import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const iaService = {
  /**
   * ✅ Generar recomendación personalizada
   * POST /api/ia/recomendacion
   */
  generarRecomendacion: async (datosCompletos) => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      
      const response = await fetch(`${API_URL}/ia/recomendacion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(datosCompletos),
      });
      
      // ✅ Verificar si la respuesta es JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('❌ Respuesta no es JSON:', textResponse.substring(0, 300));
        throw new Error(`El servidor devolvió: ${textResponse.substring(0, 100)}`);
      }
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }
      
      return data;
      
    } catch (error) {
      console.error('❌ Error en generarRecomendacion:', error);
      throw error;
    }
  },

  /**
   * ✅ Obtener recomendaciones históricas del paciente
   * GET /api/ia/recomendaciones
   */
  obtenerRecomendacionesHistoricas: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/ia/recomendaciones`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('❌ Respuesta no es JSON:', textResponse.substring(0, 200));
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener recomendaciones');
      }
      
      return data;
      
    } catch (error) {
      console.error('❌ Error en obtenerRecomendacionesHistoricas:', error);
      throw error;
    }
  },

  /**
   * ✅ Un plan guardado ("Mi plan"): la recomendación y la evaluación que se usó
   * GET /api/ia/recomendaciones/:id
   */
  obtenerPlan: async (id) => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(`${API_URL}/ia/recomendaciones/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.data) {
      throw new Error(data.message || 'No se pudo abrir el plan');
    }
    return data.data;
  },

  /**
   * ✅ Eliminar una evaluación de "Mi plan" (la evaluación con su recomendación)
   * DELETE /api/ia/recomendaciones/:id
   */
  eliminarPlan: async (id) => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(`${API_URL}/ia/recomendaciones/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json().catch(() => ({}));
    // Ya no existe en el servidor (por ejemplo, se borró desde otro teléfono): igual sale de la lista
    if (response.status === 404 && data.message === 'Evaluación no encontrada') {
      return { success: true, yaNoExistia: true };
    }
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'No se pudo eliminar la evaluación');
    }
    return data;
  },

  /**
   * ✅ Enviar duda/pregunta al chat
   * POST /api/ia/chat
   */
  enviarDuda: async (pregunta, contexto) => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/ia/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          pregunta: pregunta,
          contexto: contexto || {}
        }),
      });
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('❌ Respuesta no es JSON:', textResponse.substring(0, 200));
        throw new Error('Error en la respuesta del servidor');
      }
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al enviar duda');
      }
      
      return data;
      
    } catch (error) {
      console.error('❌ Error en enviarDuda:', error);
      throw error;
    }
  },

  /**
   * ✅ Reportar contenido generado por IA (requisito de Google Play)
   * POST /api/ia/reportes
   */
  reportarContenido: async ({ tipo, motivo, comentario, contenido }) => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(`${API_URL}/ia/reportes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ tipo, motivo, comentario, contenido }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || 'No se pudo enviar el reporte');
    }
    return data;
  },
};
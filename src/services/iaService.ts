// src/services/iaService.ts
import { API_URL } from '../config/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type { ApiErrorResponse, ApiResponse } from '../types/api';
import type {
  ContextoDuda,
  PlanGuardado,
  Recomendacion,
  ResumenPlan,
  SolicitudRecomendacion,
} from '../types/recomendacion';

type ResultadoRecomendacion = ApiResponse<Recomendacion> & {
  planId?: string | null;
};

type ResultadoRespuestaChat = ApiResponse<{ respuesta?: string }>;

type SolicitudDuda = {
  pregunta: string;
  contexto: ContextoDuda;
};

export type ReporteContenidoRequest = {
  tipo: 'recomendacion' | 'chat';
  motivo: string;
  comentario: string;
  contenido: string;
};

type ResultadoEliminarPlan = ApiResponse<unknown> | {
  success: true;
  yaNoExistia: true;
};

export const iaService = {
  /**
   * ✅ Generar recomendación personalizada
   * POST /api/ia/recomendacion
   */
  generarRecomendacion: async (
    datosCompletos: SolicitudRecomendacion
  ): Promise<ResultadoRecomendacion> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
      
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
        throw new Error('El servidor devolvió una respuesta no JSON.');
      }

      const data = await response.json() as ResultadoRecomendacion;

      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }

      return data;
      
    } catch (error) {
      console.error('iaService.generarRecomendacion', error);
      throw error;
    }
  },

  /**
   * ✅ Obtener recomendaciones históricas del paciente
   * GET /api/ia/recomendaciones
   */
  obtenerRecomendacionesHistoricas: async (): Promise<ApiResponse<ResumenPlan[]>> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      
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
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json() as ApiResponse<ResumenPlan[]>;

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener recomendaciones');
      }

      return data;
      
    } catch (error) {
      console.error('iaService.obtenerRecomendacionesHistoricas', error);
      throw error;
    }
  },

  /**
   * ✅ Un plan guardado ("Mi plan"): la recomendación y la evaluación que se usó
   * GET /api/ia/recomendaciones/:id
   */
  obtenerPlan: async (id: string): Promise<PlanGuardado> => {
    const token = await storage.get(STORAGE_KEYS.token);
    const response = await fetch(`${API_URL}/ia/recomendaciones/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json().catch(
      (): ApiResponse<PlanGuardado> => ({})
    ) as ApiResponse<PlanGuardado>;
    if (!response.ok || !data.success || !data.data) {
      throw new Error(data.message || 'No se pudo abrir el plan');
    }
    return data.data;
  },

  /**
   * ✅ Eliminar una evaluación de "Mi plan" (la evaluación con su recomendación)
   * DELETE /api/ia/recomendaciones/:id
   */
  eliminarPlan: async (id: string): Promise<ResultadoEliminarPlan> => {
    const token = await storage.get(STORAGE_KEYS.token);
    const response = await fetch(`${API_URL}/ia/recomendaciones/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json().catch(
      (): ApiResponse<unknown> => ({})
    ) as ApiResponse<unknown>;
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
  enviarDuda: async (
    pregunta: string,
    contexto: ContextoDuda
  ): Promise<ResultadoRespuestaChat> => {
    try {
      const token = await storage.get(STORAGE_KEYS.token);
      const request: SolicitudDuda = { pregunta, contexto };
      
      const response = await fetch(`${API_URL}/ia/chat`, {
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

      const data = await response.json() as ResultadoRespuestaChat;

      if (!response.ok) {
        throw new Error(data.message || 'Error al enviar duda');
      }

      return data;
      
    } catch (error) {
      console.error('iaService.enviarDuda', error);
      throw error;
    }
  },

  /**
   * ✅ Reportar contenido generado por IA (requisito de Google Play)
   * POST /api/ia/reportes
   */
  reportarContenido: async ({
    tipo,
    motivo,
    comentario,
    contenido,
  }: ReporteContenidoRequest): Promise<ApiResponse<unknown>> => {
    const token = await storage.get(STORAGE_KEYS.token);
    const response = await fetch(`${API_URL}/ia/reportes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ tipo, motivo, comentario, contenido }),
    });
    const data = await response.json().catch(
      (): ApiErrorResponse => ({})
    ) as ApiResponse<unknown>;
    if (!response.ok) {
      throw new Error(data.message || 'No se pudo enviar el reporte');
    }
    return data;
  },
};
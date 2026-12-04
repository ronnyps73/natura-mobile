import { API_URL } from '../config/api';
import type { ApiErrorResponse, ApiResponse } from '../types/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type {
  AuthValidationError,
  DatosAutenticacion,
  RegisterRequest,
  RegisterResponse,
  RespuestaAutenticacion,
  LoginCredentials,
  SolicitudLoginGoogle,
  UsuarioAutenticado,
} from '../interfaces/auth.interface';
import { normalizarErroresAuth } from '../utils/authValidation';
import { clienteHttp } from '../api/clienteHttp';

export class AuthResponseError extends Error {
  constructor(
    message: string,
    readonly validationErrors: AuthValidationError[] = [],
    readonly statusCode?: number
  ) {
    super(message);
    this.name = 'AuthResponseError';
  }
}

const extraerMensajesError = (payload: unknown): string[] => {
  if (typeof payload !== 'object' || payload === null || !('message' in payload)) {
    return [];
  }

  const message = payload.message;
  if (typeof message === 'string') return [message];
  if (Array.isArray(message)) {
    return message.filter((item): item is string => typeof item === 'string');
  }
  return [];
};

const leerRespuestaJson = async <T>(response: Response, accion: string): Promise<T> => {
  const body = await response.text();

  if (!body.trim()) {
    throw new AuthResponseError(
      `La API devolvió una respuesta vacía al ${accion} (HTTP ${response.status}).`
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    throw new AuthResponseError(
      `La API no devolvió JSON válido al ${accion} (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    const messages = extraerMensajesError(payload);
    console.log(`Mensajes de error: ${messages}`);
    const validationErrors = normalizarErroresAuth(messages, response.status);
    const errorMessage = response.status === 401
      ? 'No se pudieron validar las credenciales.'
      : `La API rechazó la solicitud al ${accion}.`;
    throw new AuthResponseError(errorMessage, validationErrors, response.status);
  }

  return payload as T;
};

const esDatosAutenticacion = (data: unknown): data is DatosAutenticacion =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as any).accessToken === 'string' &&
  typeof (data as any).usuario === 'object';

// LOG PARA VERIFICAR LA URL EN EL APK

export const authService = {
  url: `${API_URL}/auth`,

  async register(registerRequest: RegisterRequest): Promise<RegisterResponse> {
    try {
      const response = await fetch(`${this.url}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerRequest),
      });

      console.log(JSON.stringify(registerRequest));
      
      
      const data = await leerRespuestaJson<RegisterResponse>(response, 'registrarse');
      console.log(data);
      
      // Guardar token si el registro fue exitoso
      if (data.accessToken && data.usuario) {
        await storage.setMany([
          [STORAGE_KEYS.token, data.accessToken],
          [STORAGE_KEYS.usuario, JSON.stringify(data.usuario)],
        ]);
      }
      
      return data;
    } catch (error) {
      console.error('authService.register', error);
      throw error;
    }
  },

  async login(email: string, password: string): Promise<DatosAutenticacion> {
    const request: LoginCredentials = { email, password };
    const data = await clienteHttp.post<DatosAutenticacion>('/auth/login', request);

    console.log("MI DATA:", data);

    await storage.setMany([
      [STORAGE_KEYS.token, data.accessToken],
      [STORAGE_KEYS.usuario, JSON.stringify(data.usuario)],
    ]);

    return data;
  },

  async loginGoogle(
    googleToken: string,
    email: string,
    nombre: string
  ): Promise<RespuestaAutenticacion> {
    try {
      const request: SolicitudLoginGoogle = { googleToken, email, nombre };

      const response = await fetch(`${this.url}/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      
      
      const data = await leerRespuestaJson<RespuestaAutenticacion>(
        response,
        'iniciar sesión con Google'
      );
      
      if (data.success && data.data?.accessToken) {
        await storage.setMany([
          [STORAGE_KEYS.token, data.data.accessToken],
          [STORAGE_KEYS.usuario, JSON.stringify(data.data.usuario)],
        ]);
      }
      
      return data;
    } catch (error) {
      console.error('authService.loginGoogle', error);
      throw error;
    }
  },

  // Obtener token guardado
  async getToken (): Promise<string | null> {
    return storage.get(STORAGE_KEYS.token);
  },

  // Obtener usuario guardado
  async getUser (): Promise<UsuarioAutenticado | null> {
    const user = await storage.get(STORAGE_KEYS.usuario);
    return user ? JSON.parse(user) as UsuarioAutenticado : null;
  },

  // Eliminar la cuenta y todos sus datos (requisito de Google Play)
  async eliminarCuenta (): Promise<ApiResponse<unknown>> {
    const token = await storage.get(STORAGE_KEYS.token);
    const response = await fetch(`${this.url}/cuenta`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json().catch(
      (): ApiErrorResponse => ({})
    ) as ApiResponse<unknown>;
    if (!response.ok) {
      throw new Error(data.message || 'No se pudo eliminar la cuenta');
    }
    await storage.removeMany([
      STORAGE_KEYS.token,
      STORAGE_KEYS.usuario,
      STORAGE_KEYS.pacienteId,
    ]);
    return data;
  },

  // Cerrar sesión
  async logout (): Promise<void> {
    await storage.removeMany([STORAGE_KEYS.token, STORAGE_KEYS.usuario]);
  },
};
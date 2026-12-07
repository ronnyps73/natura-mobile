import { API_URL } from '../config/api';
import type { ApiErrorResponse, ApiResponse } from '../types/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import type {
  DatosAutenticacion,
  RegisterRequest,
  RegisterResponse,
  RespuestaAutenticacion,
  LoginCredentials,
  SolicitudLoginGoogle,
  UsuarioAutenticado,
} from '../interfaces/auth.interface';
import { clienteHttp } from '../api/clienteHttp';

const esDatosAutenticacion = (data: unknown): data is DatosAutenticacion =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as any).accessToken === 'string' &&
  typeof (data as any).usuario === 'object';

// LOG PARA VERIFICAR LA URL EN EL APK

export const authService = {
  url: `${API_URL}/auth`,

  async register(registerRequest: RegisterRequest): Promise<RegisterResponse> {
    const response = await clienteHttp.post<RegisterResponse>(
      '/auth/register',
      registerRequest,
      { auth: false }
    );
    if (response.accessToken && response.usuario) {
      await storage.setMany([
        [STORAGE_KEYS.token, response.accessToken],
        [STORAGE_KEYS.usuario, JSON.stringify(response.usuario)],
      ]);
    }
    
    return response;
  },

  async login(email: string, password: string): Promise<DatosAutenticacion> {
    const request: LoginCredentials = { email, password };
    const response = await clienteHttp.post<DatosAutenticacion>(
      '/auth/login',
      request,
      { auth: false }
    );
    await storage.setMany([
      [STORAGE_KEYS.token, response.accessToken],
      [STORAGE_KEYS.usuario, JSON.stringify(response.usuario)],
    ]);
    return response;
  },

  // async loginGoogle(
  //   googleToken: string,
  //   email: string,
  //   nombre: string
  // ): Promise<RespuestaAutenticacion> {
  //   try {
  //     const request: SolicitudLoginGoogle = { googleToken, email, nombre };

  //     const response = await fetch(`${this.url}/google`, {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify(request),
  //     });
      
      
  //     const data = await leerRespuestaJson<RespuestaAutenticacion>(
  //       response,
  //       'iniciar sesión con Google'
  //     );
      
  //     if (data.success && data.data?.accessToken) {
  //       await storage.setMany([
  //         [STORAGE_KEYS.token, data.data.accessToken],
  //         [STORAGE_KEYS.usuario, JSON.stringify(data.data.usuario)],
  //       ]);
  //     }
      
  //     return data;
  //   } catch (error) {
  //     console.error('authService.loginGoogle', error);
  //     throw error;
  //   }
  // },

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
import { API_URL } from '../config/api';
import type { ApiErrorResponse, ApiResponse } from '../types/api';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
// import type {
//   DatosAutenticacion,
//   RegisterRequest,
//   RegisterResponse,
//   RespuestaAutenticacion,
//   LoginCredentials,
//   SolicitudLoginGoogle,
//   UsuarioAutenticado,
// } from '../interfaces/auth.interface';
import { clienteHttp } from '../api/clienteHttp';
import { ApiSuccessResponse, AuthResponse, LoginRequest, RegisterRequest, UsuarioResponse } from '../interfaces/api';

// const esDatosAutenticacion = (data: unknown): data is DatosAutenticacion =>
//   typeof data === 'object' &&
//   data !== null &&
//   typeof (data as any).accessToken === 'string' &&
//   typeof (data as any).usuario === 'object';

// LOG PARA VERIFICAR LA URL EN EL APK

export const authService = {
  url: `${API_URL}/auth`,

  async register(registerRequest: RegisterRequest): Promise<AuthResponse> {
    const response = await clienteHttp.post<ApiSuccessResponse<AuthResponse>>(
      '/auth/register',
      registerRequest,
      { auth: false }
    );
    const data = response.data;
    if (data.accessToken && data.usuario) {
      await storage.setMany([
        [STORAGE_KEYS.token, data.accessToken],
        [STORAGE_KEYS.usuario, JSON.stringify(data.usuario)],
      ]);
    }
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const request: LoginRequest = { email, password };
    const response = await clienteHttp.post<ApiSuccessResponse<AuthResponse>>(
      '/auth/login',
      request,
      { auth: false }
    );
    const data = response.data;
    await storage.setMany([
      [STORAGE_KEYS.token, data.accessToken],
      [STORAGE_KEYS.usuario, JSON.stringify(data.usuario)],
    ]);
    return data;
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
  async getUser (): Promise<UsuarioResponse | null> {
    const user = await storage.get(STORAGE_KEYS.usuario);
    return user ? JSON.parse(user) as UsuarioResponse : null;
  },

  // Eliminar la cuenta y todos sus datos (requisito de Google Play)
  async eliminarCuenta (): Promise<void> {
    return await clienteHttp.delete('/auth/delete-account');
  },

  // Cerrar sesión
  async logout (): Promise<unknown> {
    return await clienteHttp.post('/auth/logout');
  },
};
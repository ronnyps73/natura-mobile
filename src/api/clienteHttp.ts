import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import { ErrorApi, MENSAJES_POR_DEFECTO, codigoPorStatus } from '../api/errores';
import { API_URL } from '../config/api';
import { storage } from '../storage/storage';
import { STORAGE_KEYS } from '../storage/keys';

// Campos propios que viajan en la config de axios hasta los interceptores
declare module 'axios' {
  interface AxiosRequestConfig {
    sinAuth?: boolean;
    mensajes?: Partial<Record<number, string>>;
  }
}

export interface OpcionesHttp<T> {
  /** Adjunta Bearer token y reacciona al 401 como sesión expirada. Default: true */
  auth?: boolean;
  /** Mensajes por status, ej. { 401: 'Email o contraseña incorrectos' } */
  mensajes?: Partial<Record<number, string>>;
  /** Validación en runtime de la respuesta exitosa */
  validar?: (data: unknown) => data is T;
  timeoutMs?: number;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export class ClienteHttp {
  private readonly axios: AxiosInstance;
  private onSesionExpirada?: () => void | Promise<void>;

  constructor(baseURL: string, timeout = 15_000) {
    this.axios = axios.create({
      baseURL,
      timeout,
      headers: { Accept: 'application/json' },
    });

    this.axios.interceptors.request.use(this.adjuntarToken);
    this.axios.interceptors.response.use(
      (respuesta) => respuesta,
      async (error) => {
        throw await this.traducirError(error);
      },
    );
  }

  /** Se llama una vez al iniciar la app */
  configurar(opciones: { onSesionExpirada?: () => void | Promise<void> }): void {
    this.onSesionExpirada = opciones.onSesionExpirada;
  }

  // ---------- API pública ----------

  get<T>(ruta: string, op?: OpcionesHttp<T>) {
    return this.enviar<T>('GET', ruta, undefined, op);
  }
  post<T>(ruta: string, body?: unknown, op?: OpcionesHttp<T>) {
    return this.enviar<T>('POST', ruta, body, op);
  }
  put<T>(ruta: string, body?: unknown, op?: OpcionesHttp<T>) {
    return this.enviar<T>('PUT', ruta, body, op);
  }
  patch<T>(ruta: string, body?: unknown, op?: OpcionesHttp<T>) {
    return this.enviar<T>('PATCH', ruta, body, op);
  }
  delete<T>(ruta: string, op?: OpcionesHttp<T>) {
    return this.enviar<T>('DELETE', ruta, undefined, op);
  }

  // ---------- Internos ----------

  private async enviar<T>(
    method: string,
    url: string,
    data?: unknown,
    op: OpcionesHttp<T> = {},
  ): Promise<T> {
    const { auth = true, mensajes, validar, timeoutMs, signal, headers } = op;

    const respuesta = await this.axios.request({
      method,
      url,
      data,
      headers,
      signal,
      timeout: timeoutMs,
      sinAuth: !auth,
      mensajes,
    });

    if (validar && !validar(respuesta.data)) {
      throw new ErrorApi(
        MENSAJES_POR_DEFECTO.RESPUESTA_INVALIDA,
        'RESPUESTA_INVALIDA',
        respuesta.status,
      );
    }
    return respuesta.data as T;
  }

  // Arrow function para conservar `this` al pasarla al interceptor
  private adjuntarToken = async (
    cfg: InternalAxiosRequestConfig,
  ): Promise<InternalAxiosRequestConfig> => {
    if (!cfg.sinAuth) {
      const token = await storage.get(STORAGE_KEYS.token);
      if (token) cfg.headers.Authorization = `Bearer ${token}`;
    }
    return cfg;
  };

  private async traducirError(error: unknown): Promise<ErrorApi> {
    if (error instanceof ErrorApi) return error;

    if (axios.isCancel(error)) {
      return new ErrorApi(MENSAJES_POR_DEFECTO.CANCELADO, 'CANCELADO');
    }

    if (axios.isAxiosError(error)) {
      const e = error as AxiosError<{ message?: string; error?: string }>;

      // El servidor respondió con 4xx/5xx
      if (e.response) {
        const { status, data } = e.response;
        const codigo = codigoPorStatus(status);

        // // Mensaje del servidor solo en 4xx; los 5xx siempre genéricos
        // const mensajeServidor = status < 500 ? (data?.message ?? data?.error) : undefined;
        // const mensaje =
        //   e.config?.mensajes?.[status] ?? mensajeServidor ?? MENSAJES_POR_DEFECTO[codigo];

        // if (status === 401 && !e.config?.sinAuth) {
        //   await this.onSesionExpirada?.();
        // }
        // return new ErrorApi(mensaje, codigo, status, data);

        // El mensaje del servidor NO se usa: queda solo en `detalles` para clasificar/loguear
        const mensaje = e.config?.mensajes?.[status] ?? MENSAJES_POR_DEFECTO[codigo];

        if (status === 401 && !e.config?.sinAuth) {
            await this.onSesionExpirada?.();
        }
        return new ErrorApi(mensaje, codigo, status, data);
      }

      // Sin respuesta: timeout o red
      if (e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT') {
        return new ErrorApi(MENSAJES_POR_DEFECTO.TIMEOUT, 'TIMEOUT');
      }
      return new ErrorApi(MENSAJES_POR_DEFECTO.SIN_CONEXION, 'SIN_CONEXION');
    }

    console.error('[http] error inesperado', error);
    return new ErrorApi(MENSAJES_POR_DEFECTO.DESCONOCIDO, 'DESCONOCIDO');
  }
}

// Instancia única para toda la app
export const clienteHttp = new ClienteHttp(API_URL);
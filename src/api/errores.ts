export type CodigoError =
  | 'VALIDACION'          // 400 / 422 (o validación local)
  | 'NO_AUTORIZADO'       // 401
  | 'PROHIBIDO'           // 403
  | 'NO_ENCONTRADO'       // 404
  | 'CONFLICTO'           // 409
  | 'DEMASIADAS_PETICIONES' // 429
  | 'ERROR_SERVIDOR'      // 5xx
  | 'RESPUESTA_INVALIDA'  // body inesperado
  | 'TIMEOUT'
  | 'SIN_CONEXION'
  | 'CANCELADO'
  | 'DESCONOCIDO';

export class ErrorApi extends Error {
  constructor(
    message: string,
    public readonly codigo: CodigoError,
    public readonly status?: number,
    public readonly detalles?: unknown, // body crudo del servidor (útil para errores por campo)
  ) {
    super(message);
    this.name = 'ErrorApi';
    // Necesario para que instanceof funcione al transpilar clases que extienden Error
    Object.setPrototypeOf(this, ErrorApi.prototype);
  }
}

export const MENSAJES_POR_DEFECTO: Record<CodigoError, string> = {
  VALIDACION: 'Los datos enviados no son válidos',
  NO_AUTORIZADO: 'Tu sesión no es válida o expiró',
  PROHIBIDO: 'No tienes permiso para realizar esta acción',
  NO_ENCONTRADO: 'No se encontró el recurso solicitado',
  CONFLICTO: 'La operación entra en conflicto con el estado actual',
  DEMASIADAS_PETICIONES: 'Demasiados intentos. Intenta de nuevo más tarde',
  ERROR_SERVIDOR: 'Error en el servidor. Intenta de nuevo más tarde',
  RESPUESTA_INVALIDA: 'La respuesta del servidor no es válida',
  TIMEOUT: 'La solicitud tardó demasiado. Verifica tu conexión',
  SIN_CONEXION: 'No se pudo conectar con el servidor. Verifica tu conexión',
  CANCELADO: 'La solicitud fue cancelada',
  DESCONOCIDO: 'Ocurrió un error inesperado',
};

export function codigoPorStatus(status: number): CodigoError {
  if (status === 400 || status === 422) return 'VALIDACION';
  if (status === 401) return 'NO_AUTORIZADO';
  if (status === 403) return 'PROHIBIDO';
  if (status === 404) return 'NO_ENCONTRADO';
  if (status === 409) return 'CONFLICTO';
  if (status === 429) return 'DEMASIADAS_PETICIONES';
  if (status >= 500) return 'ERROR_SERVIDOR';
  return 'DESCONOCIDO';
}

/** Para la UI: siempre devuelve un string seguro de mostrar */
export function obtenerMensajeError(error: unknown): string {
  if (error instanceof ErrorApi) return error.message;
  return MENSAJES_POR_DEFECTO.DESCONOCIDO;
}
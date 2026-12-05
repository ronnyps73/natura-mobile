import { ErrorApi } from '../api/errores';
import { extraerMensajesBackend } from '../api/errorMessages';
import {
  normalizarErroresAuth,
  traducirErroresAuth,
  type ErroresFormularioAuth,
} from './auth.validation';

export type ErroresLogin = Pick<ErroresFormularioAuth, 'email' | 'password' | 'general'>;

/** Crea el estado inicial de errores para los campos visibles en el login. */
export const erroresLoginVacios = (): ErroresLogin => ({
  email: [],
  password: [],
  general: [],
});

/** Valida que el email y la contraseña del login no estén vacíos. */
export function validarCamposLogin(email: string, password: string): ErroresLogin | null {
  const errores = erroresLoginVacios();
  if (!email.trim()) errores.email.push('Ingresa tu correo electrónico.');
  if (!password) errores.password.push('Ingresa tu contraseña.');

  return errores.email.length || errores.password.length ? errores : null;
}

/** Reduce los errores de autenticación a los campos que presenta el login. */
const aErroresLogin = (errores: ErroresFormularioAuth): ErroresLogin => ({
  email: errores.email,
  password: errores.password,
  general: errores.general,
});

/**
 * Convierte errores HTTP 4xx en errores localizados para el formulario.
 * Devuelve null para errores 5xx o errores sin status, que requieren manejo general.
 */
export function erroresLoginDesdeBackend(error: unknown): ErroresLogin | null {
  if (
    !(error instanceof ErrorApi) ||
    error.status === undefined ||
    error.status < 400 ||
    error.status >= 500
  ) {
    return null;
  }

  const mensajes = extraerMensajesBackend(error.detalles);
  const errores = normalizarErroresAuth(mensajes, error.status);
  return aErroresLogin(traducirErroresAuth(errores));
}

/** Convierte mensajes conocidos en errores localizados para mostrarlos en el login. */
export function erroresLoginDesdeMensajes(
  mensajes: string[],
  statusCode?: number
): ErroresLogin {
  return aErroresLogin(
    traducirErroresAuth(normalizarErroresAuth(mensajes, statusCode))
  );
}

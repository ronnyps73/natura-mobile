import { ErrorApi } from '../api/errores';
import { extraerMensajesBackend } from '../api/errorMessages';
import {
  erroresAuthVacios,
  normalizarErroresAuth,
  traducirErroresAuth,
  type ErroresFormularioAuth,
} from './auth.validation';

export interface DatosRegistroAuth {
  email: string;
  password: string;
  confirmPassword: string;
  aceptaTerminos: boolean;
  aceptaDatosSalud: boolean;
}

/** Valida los campos requeridos, la coincidencia de contraseñas y las aceptaciones del registro. */
export function validarRegistro(datos: DatosRegistroAuth): ErroresFormularioAuth | null {
  const errores = erroresAuthVacios();
  if (!datos.email.trim()) errores.email.push('Ingresa tu correo electrónico.');
  if (!datos.password) errores.password.push('Ingresa una contraseña.');
  if (!datos.confirmPassword) errores.confirmPassword.push('Confirma tu contraseña.');

  if (errores.email.length || errores.password.length || errores.confirmPassword.length) {
    return errores;
  }

  if (datos.password !== datos.confirmPassword) {
    errores.confirmPassword.push('Las contraseñas no coinciden.');
    return errores;
  }

  if (datos.password.length < 8) {
    errores.password.push('La contraseña debe tener al menos 8 caracteres.');
    return errores;
  }

  if (!datos.aceptaTerminos || !datos.aceptaDatosSalud) {
    errores.general.push(
      'Para crear su cuenta marque las dos casillas: los Términos de uso y el uso de sus datos de salud.'
    );
    return errores;
  }

  return null;
}

/** Convierte un error HTTP 4xx en errores de formulario para el registro. */
export function erroresRegistroDesdeBackend(error: unknown): ErroresFormularioAuth | null {
  if (
    !(error instanceof ErrorApi) ||
    error.status === undefined ||
    error.status < 400 ||
    error.status >= 500
  ) {
    return null;
  }

  const mensajes = extraerMensajesBackend(error.detalles);
  return traducirErroresAuth(normalizarErroresAuth(mensajes, error.status));
}

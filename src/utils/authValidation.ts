import { ErrorApi } from '../api/errores';
import type { AuthValidationError, AuthValidationField } from '../interfaces/auth.interface';

export type ErroresFormularioAuth = Record<AuthValidationField, string[]>;
export type ErroresLogin = Pick<ErroresFormularioAuth, 'email' | 'password' | 'general'>;

/** Crea el estado inicial de errores para todos los campos de autenticación. */
export const erroresAuthVacios = (): ErroresFormularioAuth => ({
  email: [],
  password: [],
  confirmPassword: [],
  general: [],
});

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

/** Normaliza un texto para comparar mensajes sin distinguir tildes ni mayúsculas. */
const normalizarTexto = (texto: string): string =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Asocia un mensaje del backend con el campo y código de error reconocidos. */
function errorDeMensaje(message: string): AuthValidationError {
  const texto = normalizarTexto(message);

  if (texto.includes('email') || texto.includes('correo')) {
    if (texto.includes('empty') || texto.includes('required') || texto.includes('obligatorio')) {
      return { field: 'email', code: 'EMAIL_REQUIRED' };
    }
    if (
      texto.includes('already exists') ||
      texto.includes('already registered') ||
      texto.includes('already taken')
    ) {
      return { field: 'email', code: 'EMAIL_IN_USE' };
    }
    if (texto.includes('must be an email') || texto.includes('invalid') || texto.includes('valid')) {
      return { field: 'email', code: 'EMAIL_INVALID' };
    }
    return { field: 'general', code: 'UNKNOWN' };
  }

  if (texto.includes('confirm') || texto.includes('coinciden') || texto.includes('match')) {
    return { field: 'confirmPassword', code: 'PASSWORD_MISMATCH' };
  }

  if (texto.includes('password') || texto.includes('contrasena')) {
    if (texto.includes('longer than or equal to') || texto.includes('at least')) {
      const minimum = Number(texto.match(/(?:to|at least)\s+(\d+)/)?.[1]);
      return {
        field: 'password',
        code: 'PASSWORD_MIN_LENGTH',
        params: Number.isFinite(minimum) && minimum > 0 ? { minimum } : undefined,
      };
    }
    if (
      texto.includes('minuscula') ||
      texto.includes('mayuscula') ||
      texto.includes('number')
    ) {
      return { field: 'password', code: 'PASSWORD_COMPLEXITY' };
    }
    if (texto.includes('empty') || texto.includes('required') || texto.includes('obligatoria')) {
      return { field: 'password', code: 'PASSWORD_REQUIRED' };
    }
    return { field: 'password', code: 'UNKNOWN' };
  }

  if (texto.includes('credential') || texto.includes('unauthorized') || texto.includes('credencial')) {
    return { field: 'general', code: 'INVALID_CREDENTIALS' };
  }

  return { field: 'general', code: 'UNKNOWN' };
}

/**
 * Normaliza los mensajes del backend. Si un 401 no contiene un mensaje reconocible,
 * lo interpreta como credenciales inválidas; otros status usan los mensajes recibidos.
 */
export function normalizarErroresAuth(
  messages: string[],
  statusCode?: number
): AuthValidationError[] {
  const errors = messages.map(errorDeMensaje);
  if (statusCode === 401 && errors.every((error) => error.code === 'UNKNOWN')) {
    return [{ field: 'general', code: 'INVALID_CREDENTIALS' }];
  }
  return errors.length ? errors : [{ field: 'general', code: 'UNKNOWN' }];
}

/** Traduce errores tipados a mensajes en español agrupados por campo del formulario. */
export function traducirErroresAuth(errors: AuthValidationError[]): ErroresFormularioAuth {
  const formErrors = erroresAuthVacios();

  if (!errors.length) {
    formErrors.general.push('No se pudo completar la solicitud. Inténtalo nuevamente.');
    return formErrors;
  }

  errors.forEach(({ field, code, params }) => {
    let message: string;
    switch (code) {
      case 'EMAIL_REQUIRED':
        message = 'Ingresa tu correo electrónico.';
        break;
      case 'EMAIL_INVALID':
        message = 'Ingresa un correo electrónico válido.';
        break;
      case 'EMAIL_IN_USE':
        message = 'Este correo electrónico ya está registrado.';
        break;
      case 'PASSWORD_REQUIRED':
        message = 'Ingresa una contraseña.';
        break;
      case 'PASSWORD_MIN_LENGTH':
        message = `La contraseña debe tener al menos ${params?.minimum ?? 8} caracteres.`;
        break;
      case 'PASSWORD_COMPLEXITY':
        message = 'Usa al menos una minúscula, una mayúscula y un número.';
        break;
      case 'PASSWORD_MISMATCH':
        message = 'Las contraseñas no coinciden.';
        break;
      case 'INVALID_CREDENTIALS':
        message = 'Correo o contraseña incorrectos.';
        break;
      default:
        message = 'No se pudo completar la solicitud. Revisa los datos e inténtalo nuevamente.';
    }
    formErrors[field].push(message);
  });

  return formErrors;
}

/** Reduce los errores de autenticación a los campos que presenta el login. */
const aErroresLogin = (errores: ErroresFormularioAuth): ErroresLogin => ({
  email: errores.email,
  password: errores.password,
  general: errores.general,
});

/** Extrae mensajes de validación de los formatos de detalle aceptados del backend. */
function extraerMensajesBackend(detalles: unknown): string[] {
  if (Array.isArray(detalles)) {
    return detalles.filter((item): item is string => typeof item === 'string');
  }
  if (typeof detalles !== 'object' || detalles === null || !('message' in detalles)) {
    return [];
  }

  const message = detalles.message;
  if (typeof message === 'string') return [message];
  if (Array.isArray(message)) {
    return message.filter((item): item is string => typeof item === 'string');
  }
  return [];
}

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

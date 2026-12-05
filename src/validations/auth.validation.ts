import type { AuthValidationError, AuthValidationField } from '../interfaces/auth.interface';

export type ErroresFormularioAuth = Record<AuthValidationField, string[]>;

/** Crea el estado inicial de errores para todos los campos de autenticación. */
export const erroresAuthVacios = (): ErroresFormularioAuth => ({
  email: [],
  password: [],
  confirmPassword: [],
  general: [],
});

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

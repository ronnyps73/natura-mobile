import { ErrorApi } from '../api/errores';
import { extraerMensajesBackend } from '../api/errorMessages';
import type { UpdatePacienteRequest } from '../interfaces/api';
import { calcularEdad } from '../services/pacienteService';

export type CampoEditablePerfil = keyof Pick<
  UpdatePacienteRequest,
  | 'nombre'
  | 'telefono'
  | 'fechaNacimiento'
  | 'peso'
  | 'altura'
  | 'genero'
  | 'alergias'
  | 'medicamentosActuales'
  | 'enfermedadesCronicas'
>;
export type ErroresEditarPerfil = Record<CampoEditablePerfil, string[]> & {
  general: string[];
};

export const erroresEditarPerfilVacios = (): ErroresEditarPerfil => ({
  nombre: [],
  telefono: [],
  fechaNacimiento: [],
  peso: [],
  altura: [],
  genero: [],
  alergias: [],
  medicamentosActuales: [],
  enfermedadesCronicas: [],
  general: [],
});

export function validarEditarPerfil(datos: UpdatePacienteRequest): ErroresEditarPerfil | null {
  const errores = erroresEditarPerfilVacios();
  const edad = calcularEdad(datos.fechaNacimiento);

  if (!datos.nombre?.trim()) errores.nombre.push('Ingresa tu nombre completo.');

  if (!datos.fechaNacimiento?.trim()) {
    errores.fechaNacimiento.push('Selecciona tu fecha de nacimiento.');
  } else if (edad === null || edad < 1 || edad > 120) {
    errores.fechaNacimiento.push('Ingresa una fecha válida; debes tener entre 1 y 120 años.');
  }

  if (datos.peso === undefined) {
    errores.peso.push('Ingresa tu peso.');
  } else if (!Number.isFinite(datos.peso) || datos.peso < 1 || datos.peso > 500) {
    errores.peso.push('Ingresa un peso entre 1 y 500 kg.');
  }

  if (datos.altura === undefined) {
    errores.altura.push('Ingresa tu altura.');
  } else if (!Number.isFinite(datos.altura) || datos.altura < 30 || datos.altura > 272) {
    errores.altura.push('Ingresa una altura entre 30 y 272 cm.');
  }

  if (!datos.genero) errores.genero.push('Selecciona tu género.');

  return Object.values(errores).some((mensajes) => mensajes.length > 0) ? errores : null;
}

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function campoDesdeMensaje(mensaje: string): CampoEditablePerfil | null {
  const texto = normalizar(mensaje);

  if (texto.includes('fechanacimiento') || texto.includes('fecha de nacimiento') || texto.includes('birth date')) {
    return 'fechaNacimiento';
  }
  if (texto.includes('telefono') || texto.includes('phone')) return 'telefono';
  if (texto.includes('peso') || texto.includes('weight')) return 'peso';
  if (texto.includes('altura') || texto.includes('height')) return 'altura';
  if (texto.includes('genero') || texto.includes('gender')) return 'genero';
  if (texto.includes('alergia') || texto.includes('allerg')) return 'alergias';
  if (texto.includes('medicamento') || texto.includes('medication')) return 'medicamentosActuales';
  if (texto.includes('enfermedad') || texto.includes('disease')) return 'enfermedadesCronicas';
  if (texto.includes('nombre') || texto.includes('name')) return 'nombre';

  return null;
}

export function erroresEditarPerfilDesdeBackend(error: unknown): ErroresEditarPerfil | null {
  if (!(error instanceof ErrorApi) || (error.status !== 400 && error.status !== 422)) {
    return null;
  }

  const errores = erroresEditarPerfilVacios();
  const mensajes = extraerMensajesBackend(error.detalles);

  if (mensajes.length === 0) {
    errores.general.push(error.message);
    return errores;
  }

  for (const mensaje of mensajes) {
    const campo = campoDesdeMensaje(mensaje);
    if (campo) errores[campo].push(mensaje);
    else errores.general.push(mensaje);
  }

  return errores;
}

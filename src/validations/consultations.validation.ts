import type { UpdatePacienteRequest } from '../interfaces/api';
import { calcularEdad } from '../services/pacienteService';

export interface PacienteForm {
  nombre: string;
  genero: UpdatePacienteRequest['genero'];
  fechaNacimiento: string;
  peso: string;
  altura: string;
}

export type CampoTextoPacienteForm = Exclude<keyof PacienteForm, 'genero'>;
export type ErroresPacienteForm = Record<keyof PacienteForm, string[]>;

export const erroresPacienteFormVacios = (): ErroresPacienteForm => ({
  nombre: [],
  genero: [],
  fechaNacimiento: [],
  peso: [],
  altura: [],
});

export function validarPacienteForm(datos: PacienteForm): ErroresPacienteForm | null {
  const errores = erroresPacienteFormVacios();
  const edad = calcularEdad(datos.fechaNacimiento);

  if (!datos.nombre.trim()) errores.nombre.push('Ingresa tu nombre completo.');

  if (!datos.fechaNacimiento.trim()) {
    errores.fechaNacimiento.push('Selecciona tu fecha de nacimiento.');
  } else if (edad === null || edad < 1 || edad > 120) {
    errores.fechaNacimiento.push('Ingresa una fecha válida; debes tener entre 1 y 120 años.');
  }

  const peso = Number(datos.peso.trim().replace(',', '.'));
  if (!datos.peso.trim()) {
    errores.peso.push('Ingresa tu peso.');
  } else if (!Number.isFinite(peso) || peso < 1 || peso > 500) {
    errores.peso.push('Ingresa un peso entre 1 y 500 kg.');
  }

  const altura = Number(datos.altura.trim().replace(',', '.'));
  if (!datos.altura.trim()) {
    errores.altura.push('Ingresa tu altura.');
  } else if (!Number.isFinite(altura) || altura < 30 || altura > 272) {
    errores.altura.push('Ingresa una altura entre 30 y 272 cm.');
  }

  if (!datos.genero) errores.genero.push('Selecciona tu género.');

  return Object.values(errores).some((mensajes) => mensajes.length > 0) ? errores : null;
}

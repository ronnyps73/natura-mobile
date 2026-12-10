import type { PacienteResponse, UpdatePacienteRequest } from '../../../interfaces/api';

export function desdePerfilParaEditar(perfil: PacienteResponse): UpdatePacienteRequest {
  return {
    nombre: perfil.nombre,
    telefono: perfil.telefono ?? undefined,
    genero: perfil.genero ?? undefined,
    fechaNacimiento: perfil.fechaNacimiento ?? undefined,
    peso: perfil.peso ?? undefined,
    altura: perfil.altura ?? undefined,
    alergias: perfil.alergias ?? undefined,
    medicamentosActuales: perfil.medicamentosActuales ?? undefined,
    enfermedadesCronicas: perfil.enfermedadesCronicas ?? undefined,
  };
}

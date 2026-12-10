// src/services/pacienteService.ts
import { clienteHttp } from '../api/clienteHttp';
import type {
  ApiSuccessResponse,
  PacienteResponse,
  UpdatePacienteRequest,
} from '../interfaces/api';

export function calcularEdad(fechaNacimiento?: string | null): number | null {
  if (!fechaNacimiento) return null;

  const [anio, mes, dia] = fechaNacimiento.slice(0, 10).split('-').map(Number);
  if (!anio || !mes || !dia) return null;

  const nacimiento = new Date(anio, mes - 1, dia);
  if (
    nacimiento.getFullYear() !== anio ||
    nacimiento.getMonth() !== mes - 1 ||
    nacimiento.getDate() !== dia
  ) return null;

  const hoy = new Date();
  let edad = hoy.getFullYear() - anio;
  if (
    hoy.getMonth() < mes - 1 ||
    (hoy.getMonth() === mes - 1 && hoy.getDate() < dia)
  ) edad--;

  return edad >= 0 ? edad : null;
}

export const pacienteService = {
  // ✅ Obtener perfil del paciente
  getPerfil: async (): Promise<PacienteResponse> => {
    const response = await clienteHttp.get<ApiSuccessResponse<PacienteResponse>>('/pacientes/me', { auth: true });
    return response.data;
  },

  // ✅ Actualizar perfil del paciente
  actualizarPerfil: async (data: UpdatePacienteRequest): Promise<PacienteResponse> => {
    const response = await clienteHttp.patch<ApiSuccessResponse<PacienteResponse>>(
      '/pacientes/me', 
      data,
      { auth: true }
    );
    return response.data;
  },

  // ✅ Obtener estadísticas
  getEstadisticas: async (): Promise<Record<string, unknown>> => {
    return clienteHttp.get<Record<string, unknown>>('/pacientes/estadisticas');
  },
};
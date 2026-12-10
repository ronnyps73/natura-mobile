import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import type { PacienteResponse } from '../../interfaces/api';
import { calcularEdad, pacienteService } from '../../services/pacienteService';
import { useTema } from '../../theme/ThemeContext';

const PACIENTE_INICIAL: PacienteResponse = {
  id: 0,
  nombre: '',
  genero: null,
  telefono: null,
  direccion: null,
  peso: null,
  altura: null,
  alergias: null,
  medicamentosActuales: null,
  enfermedadesCronicas: null,
  historialMedico: null,
  fechaNacimiento: null,
  createdAt: '',
  updatedAt: '',
  usuarioId: 0,
};

export default function useMiData() {
  const router = useRouter();
  const { modo, cambiarModo } = useTema();
  const [paciente, setPaciente] = useState<PacienteResponse>(PACIENTE_INICIAL);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const yaCargo = useRef(false);

  const cargar = useCallback(async () => {
    if (!yaCargo.current) setCargando(true);
    setError(null);
    try {
      const resPaciente = await pacienteService.getPerfil();
      setPaciente(resPaciente);
      yaCargo.current = true;
    } catch (e: any) {
      if (!yaCargo.current) setError(e?.message || 'Error en cargas sus datos. Revise su conexión.');
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const generoTexto = paciente.genero === 'masculino'
    ? 'Hombre'
    : paciente.genero === 'femenino'
      ? 'Mujer'
      : '';

  return {
    paciente,
    edad: calcularEdad(paciente.fechaNacimiento),
    cargando,
    error,
    modo,
    cambiarModo,
    cargar,
    generoTexto,
    irAEditarPerfil: () => router.push('/(app)/EditarPerfil'),
    irAIniciarSesion: () => router.replace('/(auth)/login'),
  };
}

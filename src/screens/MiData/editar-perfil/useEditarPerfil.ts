import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert } from '../../../components/AlertaPersonalizada';
import { pacienteService } from '../../../services/pacienteService';
import type { UpdatePacienteRequest } from '../../../interfaces/api';
import {
  erroresEditarPerfilDesdeBackend,
  erroresEditarPerfilVacios,
  validarEditarPerfil,
} from '../../../validations/editarPerfil.validation';
import type {
  CampoEditablePerfil,
  ErroresEditarPerfil,
} from '../../../validations/editarPerfil.validation';
import { desdePerfilParaEditar } from './perfilMapper';
import { ErrorApi } from '../../../api/errores';

export default function useEditarPerfil() {
  const router = useRouter();
  const [paciente, setPaciente] = useState<UpdatePacienteRequest>({});
  const [camposNumericos, setCamposNumericos] = useState({ peso: '', altura: '' });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState<ErroresEditarPerfil>(erroresEditarPerfilVacios);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    setErrores(erroresEditarPerfilVacios());
    try {
      const perfil = await pacienteService.getPerfil();
      const datosPerfil = desdePerfilParaEditar(perfil);
      setPaciente(datosPerfil);
      setCamposNumericos({
        peso: datosPerfil.peso === undefined ? '' : String(datosPerfil.peso),
        altura: datosPerfil.altura === undefined ? '' : String(datosPerfil.altura),
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron cargar sus datos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const cambiar = (campo: CampoEditablePerfil, valor: string) => {
    if (campo === 'peso' || campo === 'altura') {
      const numero = Number(valor.replace(',', '.'));
      setCamposNumericos((actual) => ({ ...actual, [campo]: valor }));
      const valorNumerico = valor.trim() && Number.isFinite(numero) ? numero : undefined;
      setPaciente((actual) =>
        campo === 'peso'
          ? { ...actual, peso: valorNumerico }
          : { ...actual, altura: valorNumerico },
      );
    } else if (campo === 'genero') {
      if (valor === 'masculino' || valor === 'femenino') {
        setPaciente((actual) => ({ ...actual, genero: valor }));
      }
    } else {
      setPaciente((actual) => ({ ...actual, [campo]: valor }));
    }

    setErrores((actuales) => {
      return { ...actuales, [campo]: [], general: [] };
    });
  };

  const guardar = async () => {
    const erroresLocales = validarEditarPerfil(paciente);
    if (erroresLocales) {
      setErrores(erroresLocales);
      return;
    }

    setErrores(erroresEditarPerfilVacios());

    setGuardando(true);
    try {
      await pacienteService.actualizarPerfil(paciente);
      router.back();
      Alert.alert('Datos guardados', 'Sus próximas recomendaciones usarán estos datos.');
    } catch (error) {
      const erroresBackend = erroresEditarPerfilDesdeBackend(error);
      if (erroresBackend) {
        setErrores(erroresBackend);
        return;
      }
      if(error instanceof ErrorApi){
        console.error({ ...error , message: error.message });
        setErrores({
          ...erroresEditarPerfilVacios(),
          general: [error.message],
        });
        return;
      }
      console.error('Error inesperado', error)
    } finally {
      setGuardando(false);
    }
  };

  return {
    paciente,
    cargando,
    error,
    guardando,
    errores,
    camposNumericos,
    cambiar,
    guardar,
    cargar,
    volver: () => router.back(),
  };
}

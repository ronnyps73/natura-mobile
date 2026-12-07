import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import { useFocusEffect, useRouter } from 'expo-router';
import { calcularEdad, pacienteService } from '../../services/pacienteService';
import type { Paciente } from '../../interfaces/paciente.interface';
import { STORAGE_KEYS } from '../../storage/keys';
import { storage } from '../../storage/storage';
import { useTema } from '../../theme/ThemeContext';

export type Formulario = {
  nombre: string;
  edad: string;
  fechaNacimiento: string;
  peso: string;
  altura: string;
  genero: 'masculino' | 'femenino' | '';
  alergias: string;
  medicamentos: string;
  enfermedades: string;
};

const VACIO: Formulario = {
  nombre: '',
  edad: '',
  fechaNacimiento: '',
  peso: '',
  altura: '',
  genero: '',
  alergias: '',
  medicamentos: '',
  enfermedades: '',
};

function texto(valor: unknown): string {
  return valor === null || valor === undefined ? '' : String(valor).trim();
}

function numeroLimpio(valor: unknown): string {
  const numero = parseFloat(String(valor).replace(',', '.'));
  return Number.isFinite(numero) && numero > 0
    ? String(Math.round(numero * 100) / 100)
    : '';
}

function desdePerfil(perfil: Paciente): Formulario {
  const genero = texto(perfil?.genero).toLowerCase();
  const edad = calcularEdad(perfil.fechaNacimiento);
  return {
    nombre: texto(perfil?.nombre),
    edad: edad === null ? '' : String(edad),
    fechaNacimiento: texto(perfil?.fechaNacimiento),
    peso: numeroLimpio(perfil?.peso),
    altura: numeroLimpio(perfil?.altura),
    genero: genero === 'masculino' || genero === 'femenino' ? genero : '',
    alergias: texto(perfil?.alergias),
    medicamentos: texto(perfil?.medicamentosActuales),
    enfermedades: texto(perfil?.enfermedadesCronicas),
  };
}

export default function useMiData() {
  const router = useRouter();
  const { modo, cambiarModo } = useTema();
  const [datos, setDatos] = useState<Formulario>(VACIO);
  const [formulario, setFormulario] = useState<Formulario>(VACIO);
  const [correo, setCorreo] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const yaCargo = useRef(false);
  const editandoRef = useRef(false);

  useEffect(() => {
    editandoRef.current = editando;
  }, [editando]);

  const cargar = useCallback(async () => {
    if (!yaCargo.current) setCargando(true);
    setError(null);
    try {
      const usuario = await storage.get(STORAGE_KEYS.usuario);
      const respuesta = await pacienteService.getPerfil();
      const perfil = respuesta;
      const deUsuario = usuario ? JSON.parse(usuario) : {};
      setCorreo(texto(perfil?.usuario?.email) || texto(deUsuario.email));
      const leidos = desdePerfil(perfil);
      setDatos(leidos);
      setFormulario(leidos);
      yaCargo.current = true;
    } catch (e: any) {
      if (!yaCargo.current) setError(e?.message || 'No se pudo cargar su perfil.');
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!editandoRef.current) cargar();
    }, [cargar])
  );

  const cambiar = (campo: keyof Formulario, valor: string) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
  };

  const guardar = async () => {
    const peso = parseFloat(formulario.peso.replace(',', '.'));
    const altura = parseFloat(formulario.altura.replace(',', '.'));
    const edad = calcularEdad(formulario.fechaNacimiento);

    if (!formulario.nombre.trim()) {
      return Alert.alert('Falta su nombre', 'Escriba su nombre completo.');
    }
    if (!formulario.fechaNacimiento.trim()) {
      return Alert.alert('Falta la fecha', 'Escriba su fecha de nacimiento.');
    }
    if (edad === null || edad < 1 || edad > 120) {
      return Alert.alert('Fecha no válida', 'Escriba una fecha de nacimiento válida.');
    }
    if (!Number.isFinite(peso) || peso < 1 || peso > 400) {
      return Alert.alert('Peso no válido', 'Escriba su peso en kilos (ej: 70.5).');
    }
    if (!Number.isFinite(altura) || altura < 0.5 || altura > 2.5) {
      return Alert.alert('Altura no válida', 'Escriba su altura en metros (ej: 1.65).');
    }
    if (!formulario.genero) {
      return Alert.alert('Falta el género', 'Elija Hombre o Mujer.');
    }

    setGuardando(true);
    try {
      const respuesta = await pacienteService.actualizarPerfil({
        nombre: formulario.nombre.trim(),
        genero: formulario.genero,
        telefono: '',
        direccion: '',
        peso,
        altura,
        alergias: formulario.alergias.trim(),
        medicamentosActuales: formulario.medicamentos.trim(),
        enfermedadesCronicas: formulario.enfermedades.trim(),
        fechaNacimiento: formulario.fechaNacimiento,
      });
      if (respuesta) {
        const leidos = desdePerfil(respuesta);
        setDatos(leidos);
        setFormulario(leidos);
      } else {
        await cargar();
      }
      setEditando(false);
      Alert.alert('Datos guardados', 'Sus próximas recomendaciones usarán estos datos.');
    } catch (e: any) {
      Alert.alert('No se pudo guardar', e?.message || 'Revise su conexión e intente de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const cancelar = () => {
    setFormulario(datos);
    setEditando(false);
  };

  const errorDeSesion = !!error && /token|acceso denegado|no autenticado|usuario no encontrado/i.test(error);
  const generoTexto = datos.genero === 'masculino'
    ? 'Hombre'
    : datos.genero === 'femenino'
      ? 'Mujer'
      : '';

  return {
    datos,
    formulario,
    correo,
    cargando,
    error,
    errorDeSesion,
    editando,
    setEditando,
    guardando,
    modo,
    cambiarModo,
    cambiar,
    guardar,
    cancelar,
    cargar,
    generoTexto,
    irAIniciarSesion: () => router.replace('/(auth)/login'),
  };
}

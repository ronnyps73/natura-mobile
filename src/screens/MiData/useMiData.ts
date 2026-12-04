import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { pacienteService } from '../../services/pacienteService';
import { STORAGE_KEYS } from '../../storage/keys';
import { storage } from '../../storage/storage';
import { useTema } from '../../theme/ThemeContext';

export type Formulario = {
  nombre: string;
  edad: string;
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

function desdePerfil(perfil: any): Formulario {
  const genero = texto(perfil?.genero).toLowerCase();
  return {
    nombre: texto(perfil?.nombre),
    edad: perfil?.edad ? String(perfil.edad) : '',
    peso: numeroLimpio(perfil?.peso),
    altura: numeroLimpio(perfil?.altura),
    genero: genero === 'masculino' || genero === 'femenino' ? genero : '',
    alergias: texto(perfil?.alergias),
    medicamentos: texto(perfil?.medicamentos_actuales),
    enfermedades: texto(perfil?.enfermedades_cronicas),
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
      if (!respuesta?.success) {
        throw new Error(respuesta?.message || 'No se pudo cargar su perfil.');
      }

      const perfil = respuesta.data || {};
      const deUsuario = usuario ? JSON.parse(usuario) : {};
      setCorreo(texto(perfil.email) || texto(deUsuario.email));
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
    const edad = parseInt(formulario.edad, 10);
    const peso = parseFloat(formulario.peso.replace(',', '.'));
    const altura = parseFloat(formulario.altura.replace(',', '.'));

    if (!formulario.nombre.trim()) {
      return Alert.alert('Falta su nombre', 'Escriba su nombre completo.');
    }
    if (!Number.isFinite(edad) || edad < 1 || edad > 120) {
      return Alert.alert('Edad no válida', 'Escriba su edad en años (ej: 45).');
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
        edad,
        peso,
        altura,
        genero: formulario.genero,
        alergias: formulario.alergias.trim(),
        medicamentos_actuales: formulario.medicamentos.trim(),
        enfermedades_cronicas: formulario.enfermedades.trim(),
      });
      if (!respuesta?.success) {
        throw new Error(respuesta?.message || 'No se pudieron guardar sus datos.');
      }

      const guardado = respuesta.data?.paciente;
      if (guardado) {
        const leidos = desdePerfil(guardado);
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

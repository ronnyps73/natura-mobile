import { useCallback, useRef, useState } from 'react';
import { Alert, AccessibilityInfo } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { iaService } from '../../services/iaService';
import { datosPreviosDesdePlan, formatearFecha, tituloDePlan } from '../../utils/planes';
import { borrarPlanDiarioDelPlan, resumenDeHoy } from '../../services/planDiarioService';
import type { ResumenHoy } from '../../services/planDiarioService';

export type ResumenPlan = {
  id: string;
  fecha: string;
  diagnosticos: string[];
  sintomas: number;
  habitos: number;
  remedio: string | null;
  ejercicio: string | null;
};

function esErrorDeSesion(mensaje: string) {
  return /token|acceso denegado|no autenticado|usuario no encontrado/i.test(mensaje || '');
}

export default function useMiPlan(navigation: any) {
  const [planes, setPlanes] = useState<ResumenPlan[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [abriendo, setAbriendo] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState<string | null>(null);
  // Plan diario en curso (se guarda en el teléfono): tarjeta "Hoy" arriba de la lista
  const [planHoy, setPlanHoy] = useState<ResumenHoy | null>(null);

  const yaCargo = useRef(false);

  // La pantalla de carga solo se muestra la primera vez; después la lista se actualiza sin parpadeo
  const cargar = useCallback(async (esRefresco = false) => {
    if (esRefresco) setRefrescando(true); else if (!yaCargo.current) setCargando(true);
    try {
      const respuesta = await iaService.obtenerRecomendacionesHistoricas();
      setPlanes(Array.isArray(respuesta?.data) ? respuesta.data : []);
      setError(null);
      yaCargo.current = true;
    } catch (e: any) {
      if (!yaCargo.current) {
        setError(e?.message || 'No se pudo cargar su plan.');
      } else if (esRefresco) {
        Alert.alert('No se pudo actualizar', 'Revise su conexión e intente de nuevo.');
      }
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  // Se recarga cada vez que el paciente entra a "Mi plan" (por si hizo una consulta nueva)
  useFocusEffect(
    useCallback(() => {
      cargar();
      resumenDeHoy().then(setPlanHoy).catch(() => setPlanHoy(null));
    }, [cargar])
  );

  const abrirPlan = async (resumen: ResumenPlan) => {
    if (abriendo) return;
    setAbriendo(resumen.id);
    try {
      const plan = await iaService.obtenerPlan(resumen.id);
      navigation.push('RecipeResult', {
        planGuardado: plan,
        datosPrevios: datosPreviosDesdePlan(plan),
      });
    } catch (e: any) {
      Alert.alert('No se pudo abrir el plan', e?.message || 'Intente de nuevo en unos minutos.');
    } finally {
      setAbriendo(null);
    }
  };

  const eliminar = async (resumen: ResumenPlan) => {
    setEliminando(resumen.id);
    try {
      await iaService.eliminarPlan(resumen.id);
      setPlanes((lista) => lista.filter((p) => p.id !== resumen.id));
      // Si era el plan que sigue día a día, también se borra del teléfono con sus recordatorios
      if (await borrarPlanDiarioDelPlan(resumen.id)) setPlanHoy(null);
      AccessibilityInfo.announceForAccessibility?.('Evaluación eliminada');
    } catch (e: any) {
      Alert.alert(
        'No se pudo eliminar',
        esErrorDeSesion(e?.message)
          ? 'Su sesión venció. Vuelva a iniciar sesión e intente de nuevo.'
          : 'Revise su conexión e intente de nuevo.'
      );
    } finally {
      setEliminando(null);
    }
  };

  const confirmarEliminar = (resumen: ResumenPlan) => {
    if (eliminando) return;
    const enCurso = !!planHoy?.planId && planHoy.planId === resumen.id;
    Alert.alert(
      'Eliminar evaluación',
      `${tituloDePlan(resumen.diagnosticos)} · ${formatearFecha(resumen.fecha)}\n\n` +
        'Se borrará de Mi plan esta evaluación con su recomendación. No se puede deshacer.' +
        (enCurso ? '\n\nEs el plan que está siguiendo: también se dejará de seguir y se quitarán sus recordatorios.' : ''),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminar(resumen) },
      ]
    );
  };


  const errorDeSesion = !!error && esErrorDeSesion(error);
  return { planes, cargando, refrescando, error, abriendo, eliminando, planHoy, cargar, abrirPlan, eliminar, confirmarEliminar, errorDeSesion };
}

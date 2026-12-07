import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { Alert } from '../../components/AlertaPersonalizada';
import { useFocusEffect } from '@react-navigation/native';
import {
  cerrarPlan,
  fechaLocal,
  repetirPlan,
} from '../../utils/planDiario';
import type { Animo, PlanDiario, ResultadoFinal } from '../../utils/planDiario';
import { guardarPlanDiario, obtenerPlanDiario } from '../../services/planDiarioService';
import {
  abrirAjustesDeAlarmas,
  alarmasExactasHayQueActivar,
  pedirPermiso,
  programarAvisoDePrueba,
  recordatoriosDisponibles,
  reprogramarRecordatorios,
  tienePermiso,
} from '../../services/recordatoriosService';

export default function useHoy(navigation: any) {
  const [plan, setPlan] = useState<PlanDiario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [hoy, setHoy] = useState(fechaLocal());
  const [permiso, setPermiso] = useState(true);
  // Recién cerrado: se muestra la respuesta a "¿Cómo le fue?"
  const [cierre, setCierre] = useState<{ resultado: ResultadoFinal; plan: PlanDiario } | null>(null);
  const planRef = useRef<PlanDiario | null>(null);

  const cargar = useCallback(async () => {
    const guardado = await obtenerPlanDiario();
    planRef.current = guardado;
    setPlan(guardado);
    setHoy(fechaLocal());
    setCargando(false);
    if (guardado?.recordatorios && recordatoriosDisponibles) setPermiso(await tienePermiso());
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  // Si la app vuelve del fondo (por ejemplo, al día siguiente), se actualiza el día
  useEffect(() => {
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') cargar();
    });
    return () => sub.remove();
  }, [cargar]);

  // Aplica un cambio sobre la última versión del plan, lo guarda y ajusta los avisos
  const aplicar = (cambio: (p: PlanDiario) => PlanDiario, retrasoMs = 1500) => {
    const actual = planRef.current;
    if (!actual) return null;
    const nuevo = cambio(actual);
    planRef.current = nuevo;
    setPlan(nuevo);
    guardarPlanDiario(nuevo).catch((e) =>
      Alert.alert('No se pudo guardar', e?.message || 'Intente de nuevo.')
    );
    reprogramarRecordatorios(nuevo, retrasoMs);
    return nuevo;
  };

  const irA = (ruta: string) => navigation.navigate(ruta, undefined, { pop: true });

  const verPlanCompleto = () => {
    if (!plan) return;
    navigation.push('RecipeResult', {
      desdeHoy: true,
      planGuardado: {
        id: plan.planId,
        fecha: plan.fechaPlan,
        recomendacion: plan.recomendacion,
        evaluacion: {
          diagnostico: { opciones_seleccionadas: plan.datosPrevios.diagnosticos },
          sintomas: { opciones_seleccionadas: plan.datosPrevios.sintomas },
        },
      },
      datosPrevios: plan.datosPrevios,
    });
  };

  const cambiarRecordatorios = async (activar: boolean) => {
    if (activar) {
      const ok = await pedirPermiso();
      setPermiso(ok);
      if (!ok) {
        Alert.alert(
          'Avisos bloqueados',
          'Para recibir recordatorios, permita las notificaciones de NaturMD en los ajustes del teléfono.',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }
    }
    aplicar((p) => ({ ...p, recordatorios: activar }), 0);
  };

  const probarAviso = async () => {
    const ok = await programarAvisoDePrueba(60);
    setPermiso(ok);
    if (ok) {
      Alert.alert(
        'Aviso de prueba',
        'Le llegará un aviso en 1 minuto. Puede salir de la app o bloquear el teléfono para ver cómo llega.' +
          (alarmasExactasHayQueActivar
            ? '\n\nSi tarda más de 2 minutos, toque "Avisos a la hora exacta" y active NaturMD.'
            : '')
      );
    } else {
      Alert.alert(
        'Avisos bloqueados',
        'Para recibir recordatorios, permita las notificaciones de NaturMD en los ajustes del teléfono.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        ]
      );
    }
  };

  // Android 12+ puede atrasar los avisos hasta una hora sin el permiso "Alarmas y recordatorios"
  const explicarAlarmas = () => {
    Alert.alert(
      'Avisos a la hora exacta',
      'Sin este permiso, Android puede atrasar los avisos hasta una hora. En la pantalla que se abre, toque NaturMD y active "Permitir alarmas y recordatorios".',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir ajustes', onPress: () => abrirAjustesDeAlarmas() },
      ]
    );
  };

  const dejarPlan = () => {
    Alert.alert(
      'Dejar este plan',
      'Se borran sus recordatorios. Su recomendación sigue guardada en Mi plan.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Dejar plan', style: 'destructive', onPress: () => aplicar((p) => cerrarPlan(p, 'dejado'), 0) },
      ]
    );
  };

  const terminar = (resultado: ResultadoFinal) => {
    const cerrado = aplicar((p) => cerrarPlan(p, 'terminado', resultado), 0);
    if (cerrado) setCierre({ resultado, plan: cerrado });
  };

  const repetir = async () => {
    if (!cierre) return;
    const nuevo = repetirPlan(cierre.plan);
    planRef.current = nuevo;
    setPlan(nuevo);
    setCierre(null);
    try {
      await guardarPlanDiario(nuevo);
    } catch (e: any) {
      Alert.alert('No se pudo guardar', e?.message || 'Intente de nuevo.');
    }
    reprogramarRecordatorios(nuevo);
  };

  // ---------------- Partes de la pantalla ----------------


  return { plan, cargando, hoy, permiso, cierre, aplicar, irA, verPlanCompleto, cambiarRecordatorios, probarAviso, explicarAlarmas, dejarPlan, terminar, repetir };
}

import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  MAX_TOMAS,
  conAjustes,
  crearPlanDiario,
  diaDelPlan,
  estaVigente,
  horasPorDefecto,
  minutosDeHora,
  moverHora,
  opcionesDeDias,
  sugerirAjustes,
} from '../../utils/planDiario';
import type { PlanDiario } from '../../utils/planDiario';
import { guardarPlanDiario, obtenerPlanDiario } from '../../services/planDiarioService';
import {
  abrirAjustesDeAlarmas,
  alarmasExactasHayQueActivar,
  pedirPermiso,
  recordatoriosDisponibles,
  reprogramarRecordatorios,
} from '../../services/recordatoriosService';

const AVISO_ALARMAS_MOSTRADO = 'naturmd.avisoAlarmasExactas';

function confirmar(titulo: string, mensaje: string, textoSi: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(titulo, mensaje, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: textoSi, onPress: () => resolve(true) },
    ]);
  });
}

export default function useEmpezarPlan(route: any) {
  const router = useRouter();
  const editar = !!route.params?.editar;
  const recomendacion = route.params?.recomendacion || null;
  const sugerencia = useMemo(() => sugerirAjustes(recomendacion), [recomendacion]);

  const [cargando, setCargando] = useState(true);
  const [vigente, setVigente] = useState<PlanDiario | null>(null);
  const [remedio, setRemedio] = useState(sugerencia.remedio);
  const [horasTomas, setHorasTomas] = useState<string[]>(sugerencia.horasTomas);
  const [horaChequeo, setHoraChequeo] = useState(sugerencia.horaChequeo);
  const [dias, setDias] = useState(sugerencia.dias);
  const [diasSugeridos, setDiasSugeridos] = useState(sugerencia.diasSugeridos);
  const [empiezaHoy, setEmpiezaHoy] = useState(sugerencia.empiezaHoy);
  const [recordatorios, setRecordatorios] = useState(recordatoriosDisponibles);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vivo = true;
    obtenerPlanDiario().then((plan) => {
      if (!vivo) return;
      const actual = estaVigente(plan) ? plan : null;
      setVigente(actual);
      if (editar && actual) {
        setRemedio(actual.remedio);
        setHorasTomas(actual.horasTomas);
        setHoraChequeo(actual.horaChequeo);
        setDias(actual.dias);
        setDiasSugeridos(actual.dias);
        setRecordatorios(actual.recordatorios && recordatoriosDisponibles);
      }
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, [editar]);

  const titulo: string = editar ? vigente?.titulo || '' : route.params?.titulo || 'Consulta general';
  const avisosPorDia = horasTomas.length + 1;

  const cambiarToma = (indice: number, hora: string) => {
    setHorasTomas((horas) => horas.map((actual, i) => (i === indice ? hora : actual)));
  };
  const quitarToma = (indice: number) => {
    setHorasTomas((horas) => horas.filter((_, i) => i !== indice));
  };
  const agregarToma = () => {
    setHorasTomas((horas) => {
      if (horas.length >= MAX_TOMAS) return horas;
      const libre = horasPorDefecto(horas.length + 1).find((hora) => !horas.includes(hora));
      const ultima = horas.reduce(
        (max, hora) => (minutosDeHora(hora) > minutosDeHora(max) ? hora : max),
        horas[0] || '08:00'
      );
      return [...horas, libre || moverHora(ultima, 120)];
    });
  };

  const guardar = async () => {
    if (guardando) return;
    if (!editar && vigente) {
      const dia = Math.max(1, Math.min(diaDelPlan(vigente), vigente.dias));
      const seguir = await confirmar(
        'Ya tiene un plan en curso',
        `Está siguiendo su plan de ${vigente.titulo} (día ${dia} de ${vigente.dias}). Si empieza este, el anterior se cierra.`,
        'Empezar este plan'
      );
      if (!seguir) return;
    }

    setGuardando(true);
    try {
      let conRecordatorios = recordatorios && recordatoriosDisponibles;
      let sinPermiso = false;
      if (conRecordatorios && !(await pedirPermiso())) {
        conRecordatorios = false;
        sinPermiso = true;
      }

      const plan =
        editar && vigente
          ? conAjustes(vigente, { horasTomas, horaChequeo, dias, recordatorios: conRecordatorios })
          : crearPlanDiario({
              planId: route.params?.planId || null,
              titulo,
              fechaPlan: route.params?.fechaPlan || null,
              recomendacion,
              datosPrevios: route.params?.datosPrevios,
              ajustes: { remedio, horasTomas, horaChequeo, dias, empiezaHoy },
              recordatorios: conRecordatorios,
            });

      await guardarPlanDiario(plan);
      reprogramarRecordatorios(plan);

      const continuar = () => (
        editar ? router.back() : router.replace('/(app)/Hoy')
      );

      let mostrarAlarmas = false;
      if (conRecordatorios && alarmasExactasHayQueActivar) {
        try {
          mostrarAlarmas = !(await AsyncStorage.getItem(AVISO_ALARMAS_MOSTRADO));
          if (mostrarAlarmas) await AsyncStorage.setItem(AVISO_ALARMAS_MOSTRADO, '1');
        } catch {
          mostrarAlarmas = false;
        }
      }

      if (mostrarAlarmas) {
        Alert.alert(
          'Un paso más',
          'Para que los avisos lleguen a la hora exacta, active "Alarmas y recordatorios" para NaturMD. Sin ese permiso, Android puede atrasarlos hasta una hora.',
          [
            { text: 'Ahora no', style: 'cancel', onPress: continuar },
            {
              text: 'Activar',
              onPress: () => {
                continuar();
                abrirAjustesDeAlarmas();
              },
            },
          ]
        );
      } else if (sinPermiso) {
        Alert.alert(
          'Recordatorios apagados',
          'No tenemos permiso para enviarle avisos. Puede activarlos después en "Hoy" o en los ajustes del teléfono.',
          [{ text: 'Entendido', onPress: continuar }]
        );
      } else {
        continuar();
      }
    } catch (e: any) {
      Alert.alert('No se pudo guardar su plan', e?.message || 'Intente de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  return {
    editar,
    vigente,
    remedio,
    titulo,
    horasTomas,
    horaChequeo,
    setHoraChequeo,
    dias,
    setDias,
    diasSugeridos,
    empiezaHoy,
    setEmpiezaHoy,
    recordatorios,
    recordatoriosDisponibles,
    setRecordatorios,
    guardando,
    cargando,
    avisosPorDia,
    puedeAgregarToma: horasTomas.length < MAX_TOMAS,
    opcionesDuracion: opcionesDeDias(diasSugeridos),
    cambiarToma,
    quitarToma,
    agregarToma,
    guardar,
    goBack: () => router.back(),
  };
}

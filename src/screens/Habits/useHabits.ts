import { useMemo, useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import { habitsService } from '../../services/habitsService';
import { armarListasDeHabitos } from '../../config/habitosPorDiagnostico';
import { useCatalogo } from '../../services/catalogoService';

interface RouteParams {
  params?: {
    datosPrevios?: {
      diagnostico?: any;
      sintomas?: any;
      [key: string]: any;
    };
  };
}

export default function useHabits(route: RouteParams, navigation: any) {
  const datosPrevios = route.params?.datosPrevios || {};
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [otherHabit, setOtherHabit] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mostrarOtros, setMostrarOtros] = useState(false);
  const catalogo = useCatalogo();

  const { secciones, generales } = useMemo(
    () => armarListasDeHabitos(
      datosPrevios.diagnosticos,
      datosPrevios.otros,
      datosPrevios.sintomas,
      datosPrevios.otrosSintomas,
      catalogo
    ),
    [datosPrevios.diagnosticos, datosPrevios.otros, datosPrevios.sintomas, datosPrevios.otrosSintomas, catalogo]
  );
  const esPersonalizado = secciones.length > 0;
  const otrosMarcados = generales.filter((habit) => selectedHabits.includes(habit)).length;

  const toggleHabit = (habit: string): void => {
    if (selectedHabits.includes(habit)) {
      setSelectedHabits(selectedHabits.filter((selected) => selected !== habit));
    } else {
      setSelectedHabits([...selectedHabits, habit]);
    }
  };

  const handleContinue = async (): Promise<void> => {
    if (selectedHabits.length === 0 && !otherHabit.trim()) {
      Alert.alert('Aviso', 'Por favor, selecciona al menos un hábito o describe otro.');
      return;
    }

    setIsLoading(true);

    try {
      const resultado = await habitsService.guardarHabitos(
        selectedHabits,
        otherHabit.trim()
      );

      const todosLosDatos = {
        ...datosPrevios,
        habitos: {
          opcionesSeleccionadas: selectedHabits,
          otroHabito: otherHabit.trim(),
        },
        habitosGuardados: resultado,
      };

      navigation.navigate('MentalRisk', { datosPrevios: todosLosDatos });
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'No se pudieron guardar los hábitos. Por favor, intenta de nuevo.'
      );
      console.error('❌ Error al guardar hábitos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    selectedHabits,
    otherHabit,
    setOtherHabit,
    isLoading,
    mostrarOtros,
    setMostrarOtros,
    secciones,
    generales,
    esPersonalizado,
    otrosMarcados,
    toggleHabit,
    handleContinue,
  };
}

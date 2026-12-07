import { useMemo, useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import { mentalHealthService } from '../../services/mentalHealthService';
import { useCatalogo } from '../../services/catalogoService';
import {
  armarFactoresEmocionales,
  NINGUNA_OPCION_EMOCIONAL,
  OPCIONES_EMOCIONALES_GENERALES,
} from '../../config/emocionesPorDiagnostico';

export default function useMentalRisk(route: any, navigation: any) {
  const datosPrevios = route.params?.datosPrevios || {};
  const [selectedRisks, setSelectedRisks] = useState<string[]>([]);
  const [otherRisk, setOtherRisk] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const risksList = [...OPCIONES_EMOCIONALES_GENERALES, NINGUNA_OPCION_EMOCIONAL];
  const catalogo = useCatalogo();

  const seccionesDiagnostico = useMemo(
    () => armarFactoresEmocionales(datosPrevios.diagnosticos, datosPrevios.otros, catalogo),
    [datosPrevios.diagnosticos, datosPrevios.otros, catalogo]
  );
  const esPersonalizado = seccionesDiagnostico.length > 0;

  const toggleRisk = (risk: string) => {
    if (risk === NINGUNA_OPCION_EMOCIONAL) {
      setSelectedRisks([NINGUNA_OPCION_EMOCIONAL]);
      return;
    }

    let newSelected = selectedRisks.filter((selected) => selected !== NINGUNA_OPCION_EMOCIONAL);

    if (newSelected.includes(risk)) {
      newSelected = newSelected.filter((selected) => selected !== risk);
    } else {
      newSelected.push(risk);
    }
    setSelectedRisks(newSelected);
  };

  const handleContinue = async () => {
    if (selectedRisks.length === 0 && !otherRisk.trim()) {
      Alert.alert(
        'Aviso',
        'Por favor, selecciona al menos un factor de riesgo o comparte algo.'
      );
      return;
    }

    setIsLoading(true);

    try {
      const resultado = await mentalHealthService.guardarSaludMental(
        selectedRisks,
        otherRisk.trim()
      );

      const todosLosDatos = {
        ...datosPrevios,
        saludMental: {
          opcionesSeleccionadas: selectedRisks,
          otroRiesgo: otherRisk.trim(),
        },
        saludMentalGuardado: resultado,
      };

      navigation.navigate('Analyzing', { datosPrevios: todosLosDatos });
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'No se pudieron guardar los datos. Por favor, intenta de nuevo.'
      );
      console.error('❌ Error al guardar salud mental:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    selectedRisks,
    otherRisk,
    setOtherRisk,
    isLoading,
    risksList,
    seccionesDiagnostico,
    esPersonalizado,
    toggleRisk,
    handleContinue,
  };
}

import { useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import { diagnosticoService } from '../../services/diagnosticoService';

export const NO_DIAGNOSIS_OPTION = 'No tengo diagn\u00f3stico / No s\u00e9';

export default function useSelectDiagnosis(navigation: any) {
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
  const [otherDiagnosis, setOtherDiagnosis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Lista ampliada a 20 diagnósticos comunes en adultos (+45)
  const diagnosisList = [
    'Diabetes', 'Presión Alta',
    'Colesterol Alto', 'Artritis / Artrosis',
    'Osteoporosis', 'Hipotiroidismo',
    'Gastritis / Úlcera', 'Problemas de Próstata',
    'Menopausia', 'Cardiopatía',
    'Asma', 'EPOC (Pulmones)',
    'Migraña Crónica', 'Insuficiencia Renal',
    'Glaucoma / Cataratas', 'Insomnio Crónico',
    'Ansiedad / Depresión', 'Obesidad',
    'Ácido Úrico / Gota', 'Hígado Graso'
  ];

  // ✅ Seleccionar un diagnóstico normal, o la opción especial "No sé"
  const toggleDiagnosis = (diagnosis: string) => {
    if (diagnosis === NO_DIAGNOSIS_OPTION) {
      if (selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION)) {
        setSelectedDiagnoses([]);
      } else {
        // "No sé" es excluyente: limpia cualquier otra selección y el campo "Otro"
        setSelectedDiagnoses([NO_DIAGNOSIS_OPTION]);
        setOtherDiagnosis('');
      }
      return;
    }

    // Si estaba marcado "No sé" y ahora elige un diagnóstico real, se quita esa marca
    const baseSelection = selectedDiagnoses.filter(d => d !== NO_DIAGNOSIS_OPTION);

    if (baseSelection.includes(diagnosis)) {
      setSelectedDiagnoses(baseSelection.filter(d => d !== diagnosis));
    } else {
      setSelectedDiagnoses([...baseSelection, diagnosis]);
    }
  };

  // ✅ Si el usuario escribe en "Otro" mientras tenía marcado "No sé", se destilde automáticamente
  const handleOtherDiagnosisChange = (text: string) => {
    setOtherDiagnosis(text);
    if (text.trim() && selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION)) {
      setSelectedDiagnoses(selectedDiagnoses.filter(d => d !== NO_DIAGNOSIS_OPTION));
    }
  };

  const handleContinue = async () => {
    const marcoNoTieneDiagnostico = selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION);
    const totalmenteVacio = selectedDiagnoses.length === 0 && !otherDiagnosis.trim();

    // Si eligió explícitamente "No sé", avanzamos directo (ya es una elección clara)
    if (marcoNoTieneDiagnostico) {
      continuarSinDiagnostico();
      return;
    }

    // Si no seleccionó nada en absoluto, confirmamos antes de avanzar sin diagnóstico
    if (totalmenteVacio) {
      Alert.alert(
        'Sin diagnóstico seleccionado',
        'No seleccionaste ningún diagnóstico. Puedes continuar y te daremos recomendaciones generales de bienestar, o volver a revisar la lista.',
        [
          { text: 'Volver a revisar', style: 'cancel' },
          { text: 'Continuar de todas formas', onPress: continuarSinDiagnostico }
        ]
      );
      return;
    }

    // Flujo normal: hay al menos un diagnóstico real seleccionado o escrito
    setIsLoading(true);

    try {
      const resultado = await diagnosticoService.guardarDiagnosticos(
        selectedDiagnoses,
        otherDiagnosis.trim()
      );


      if (!resultado.success) {
        throw new Error(resultado.message || 'Error al guardar diagnósticos');
      }

      const datosDiagnostico = {
        diagnosticos: selectedDiagnoses,
        otros: otherDiagnosis.trim(),
        diagnosticoGuardado: resultado,
        pacienteId: resultado?.data?.paciente_id || null
      };


      navigation.navigate('HasSymptoms', { datosPrevios: datosDiagnostico });

    } catch (error: any) {
      console.error('❌ Error al guardar diagnósticos:', error);
      Alert.alert(
        'Error',
        error.message || 'No se pudieron guardar los diagnósticos. Por favor, intenta de nuevo.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Continúa sin guardar ningún diagnóstico (ni llama al backend para esto,
  // igual que cuando el usuario responde "NO" en la pantalla anterior)
  const continuarSinDiagnostico = () => {
    const datosDiagnostico = {
      diagnosticos: [],
      otros: '',
      diagnosticoGuardado: null,
      pacienteId: null
    };


    navigation.navigate('HasSymptoms', { datosPrevios: datosDiagnostico });
  };

  return {
    diagnosisList,
    selectedDiagnoses,
    otherDiagnosis,
    isLoading,
    toggleDiagnosis,
    handleOtherDiagnosisChange,
    handleContinue,
    continuarSinDiagnostico,
  };
}

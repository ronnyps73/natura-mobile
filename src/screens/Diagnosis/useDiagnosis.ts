import { useState } from 'react';

const diagnosisList = [
  'Diabetes',
  'Hipertensión',
  'Artritis',
  'Gastritis',
  'Asma',
  'Migraña Crónica',
  'Hipotiroidismo',
  'Ansiedad Clínica',
];

const symptomsList = [
  'Dolor de cabeza',
  'Estrés',
  'Insomnio',
  'Mala digestión',
  'Dolor muscular',
  'Fatiga',
  'Resfriado',
  'Falta de energía',
];

export default function useDiagnosis(navigation: any) {
  const [hasDiagnosis, setHasDiagnosis] = useState<boolean | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [otherDetails, setOtherDetails] = useState('');

  const toggleItem = (item: string) => {
    setSelectedItems((items) => (
      items.includes(item) ? items.filter((selected) => selected !== item) : [...items, item]
    ));
  };

  const handleHasDiagnosisSelect = (value: boolean) => {
    if (hasDiagnosis !== value) {
      setHasDiagnosis(value);
      setSelectedItems([]);
    }
  };

  const handleAnalyze = () => ({
    tieneDiagnostico: hasDiagnosis,
    [hasDiagnosis ? 'diagnosticos' : 'sintomas']: selectedItems,
    detallesAdicionales: otherDetails,
  });

  return {
    hasDiagnosis,
    selectedItems,
    otherDetails,
    setOtherDetails,
    currentList: hasDiagnosis ? diagnosisList : symptomsList,
    toggleItem,
    handleHasDiagnosisSelect,
    handleAnalyze,
    goBack: () => navigation.goBack(),
  };
}

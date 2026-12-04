import { useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../../storage/keys';
import { storage } from '../../storage/storage';

export default function useHasLabs(route: any, navigation: any) {
  const [pacienteId, setPacienteId] = useState<string | null>(null);
  const datosPrevios = route.params?.datosPrevios || {};

  useEffect(() => {
    const loadPacienteId = async () => {
      let id = route.params?.pacienteId || null;
      if (!id) {
        id = await storage.get(STORAGE_KEYS.pacienteId);
      }
      if (!id) {
        const userStr = await storage.get(STORAGE_KEYS.usuario);
        if (userStr) {
          const user = JSON.parse(userStr);
          id = user.pacienteId || null;
        }
      }
      setPacienteId(id);
    };
    loadPacienteId();
  }, []);


  const handleYes = () => {
    navigation.navigate('LabValues', {
      pacienteId: pacienteId,
      datosPrevios: datosPrevios,
    });
  };

  // ✅ CORREGIDO: Navega a Habits en lugar de Analyzing
  const handleNo = () => {
    const datosCompletos = {
      ...datosPrevios,
      pacienteId: pacienteId,
      tieneLaboratorios: false,
      laboratorios: {},
      archivos: [],
      notas: 'Sin datos de laboratorio',
    };
    
    navigation.navigate('Habits', { datosPrevios: datosCompletos });
  };

  return { handleYes, handleNo };
}

import { useMemo, useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import { sintomaService } from '../../services/sintomaService';
import { armarListasDeSintomas } from '../../config/sintomasPorDiagnostico';
import { useCatalogo } from '../../services/catalogoService';

export default function useSelectSymptoms(route: any, navigation: any) {
  const datosPrevios = route.params?.datosPrevios || {};

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [otherSymptom, setOtherSymptom] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [mostrarOtros, setMostrarOtros] = useState<boolean>(false);

  // ✅ Síntomas según el diagnóstico elegido antes (ej: "Diabetes" → Sed Excesiva,
  // Orinar con Frecuencia...). Si no eligió diagnóstico (o marcó "No sé"), se muestra
  // la lista general de siempre, igual que antes.
  // Las listas vienen del servidor (las edita el equipo de NaturMD en /admin/catalogo.html); sin
  // conexión se usan las que trae la app.
  const catalogo = useCatalogo();
  const { secciones, generales } = useMemo(
    () => armarListasDeSintomas(datosPrevios.diagnosticos, datosPrevios.otros, catalogo),
    [datosPrevios.diagnosticos, datosPrevios.otros, catalogo]
  );
  const esPersonalizado = secciones.length > 0;
  // Cuántos de los "otros síntomas" ya marcó (se muestra en el botón si están ocultos)
  const otrosMarcados = generales.filter((s) => selectedSymptoms.includes(s)).length;

  const toggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const handleContinue = async () => {
    // Validar que haya al menos un síntoma o texto en "otro"
    if (selectedSymptoms.length === 0 && !otherSymptom.trim()) {
      Alert.alert('Atención', 'Selecciona al menos un síntoma o escribe otro');
      return;
    }

    setLoading(true);
    try {
      // Guardar en la base de datos
      const response = await sintomaService.guardarSintomas(
        selectedSymptoms,
        otherSymptom.trim()
      );

      if (response.success) {

        // Juntamos toda la información acumulada
        const todosLosDatos = {
          ...datosPrevios,
          sintomas: selectedSymptoms,
          otrosSintomas: otherSymptom.trim(),
          sintomaId: response.data?.id || null,
        };


        // Navegar a la siguiente pantalla
        navigation.navigate('HasLabs', { datosPrevios: todosLosDatos });
      } else {
        Alert.alert('Error', response.message || 'Error al guardar síntomas');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return {
    selectedSymptoms,
    otherSymptom,
    setOtherSymptom,
    loading,
    mostrarOtros,
    setMostrarOtros,
    secciones,
    generales,
    esPersonalizado,
    otrosMarcados,
    toggleSymptom,
    handleContinue,
  };
}

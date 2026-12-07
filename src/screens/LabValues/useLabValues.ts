import { useCallback, useEffect, useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import * as ImagePicker from 'expo-image-picker';
import { laboratorioService } from '../../services/laboratorioService';
import { archivoService } from '../../services/archivoService';
import { STORAGE_KEYS } from '../../storage/keys';
import { storage } from '../../storage/storage';

export default function useLabValues(route: any, navigation: any) {
  const [pacienteId, setPacienteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [labData, setLabData] = useState<any>({});
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const datosPrevios = route.params?.datosPrevios || {};
  const diagnosticos = datosPrevios.diagnosticos || [];

  useEffect(() => {
    const loadPacienteId = async () => {
      try {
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
      } catch (error) {
        console.error('❌ Error cargando pacienteId:', error);
      }
    };

    loadPacienteId();
  }, []);

  const showDiabetes = diagnosticos.some((d: string) => d.toLowerCase().includes('diabetes'));
  const showHipertension = diagnosticos.some((d: string) =>
    d.toLowerCase().includes('presión') || d.toLowerCase().includes('hipertensión')
  );
  const showColesterol = diagnosticos.some((d: string) =>
    d.toLowerCase().includes('colesterol') || d.toLowerCase().includes('lípido')
  );
  const hasSpecificLabs = showDiabetes || showHipertension || showColesterol;

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permiso necesario', 'Necesitamos acceso a la cámara.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('❌ Error al tomar foto:', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('❌ Error al seleccionar imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const handleImageOption = useCallback(() => {
    Alert.alert(
      'Adjuntar Laboratorio',
      '¿De dónde desea obtener la imagen?',
      [
        { text: '📷 Tomar Foto', onPress: takePhoto },
        { text: '🖼️ Elegir de Galería', onPress: pickImage },
        { text: '❌ Cancelar', style: 'cancel' },
      ]
    );
  }, []);

  const removeImage = useCallback(() => {
    Alert.alert(
      'Eliminar imagen',
      '¿Deseas eliminar la imagen adjunta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', onPress: () => setImageUri(null), style: 'destructive' },
      ]
    );
  }, []);

  const navegarASiguiente = async () => {
    const id = pacienteId || await storage.get(STORAGE_KEYS.pacienteId);

    if (!id) {
      Alert.alert('Error', 'No se encontró el ID del paciente.');
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);
    setLoading(true);

    try {
      let laboratorioId = null;
      let archivosSubidos = [];

      if (Object.keys(labData).length > 0 || imageUri) {
        const labDataToSend = {
          paciente_id: id,
          tipo_examen: 'SANGRE',
          observacion: 'Análisis de laboratorio',
          resultados: labData,
          estado: 'COMPLETADO',
        };

        const labResponse = await laboratorioService.guardarLaboratorio(labDataToSend);

        if (labResponse.success && labResponse.data) {
          laboratorioId = labResponse.data.id;
        } else {
          throw new Error(labResponse.message || 'Error al guardar laboratorio');
        }

        if (imageUri && laboratorioId) {
          setUploadingFiles(true);

          try {
            const archivoResponse = await archivoService.subirMultiplesArchivos(
              [{
                uri: imageUri,
                name: `laboratorio_${Date.now()}.jpg`,
                type: 'image/jpeg',
              }],
              {
                paciente_id: id,
                laboratorio_id: laboratorioId,
                categoria: 'LABORATORIO',
              }
            );

            if (archivoResponse.success) {
              archivosSubidos = archivoResponse.data || [];
            }
          } catch (uploadError) {
            console.error('⚠️ Error al subir imagen:', uploadError);
          }
          setUploadingFiles(false);
        }
      }

      const todosLosDatos = {
        ...datosPrevios,
        pacienteId: id,
        laboratorios: labData,
        laboratorioId,
        tieneLaboratorios: !!laboratorioId || !!imageUri || Object.keys(labData).length > 0,
        archivos: imageUri ? [imageUri] : [],
        archivosSubidos,
      };

      navigation.navigate('Habits', { datosPrevios: todosLosDatos });
    } catch (error: any) {
      console.error('❌ Error:', error);
      Alert.alert('Error', error.message || 'Ocurrió un error al guardar los datos.');
    } finally {
      setLoading(false);
      setUploadingFiles(false);
      setIsSubmitting(false);
    }
  };

  const handleContinue = async () => {
    if (!imageUri && Object.keys(labData).length === 0) {
      Alert.alert(
        'Sin datos de laboratorio',
        'No has adjuntado imagen ni ingresado valores. ¿Deseas continuar?',
        [
          { text: 'Volver', style: 'cancel' },
          { text: 'Continuar', onPress: () => navegarASiguiente() },
        ]
      );
      return;
    }
    navegarASiguiente();
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      setImageUri(null);
    });
    return unsubscribe;
  }, [navigation]);

  return {
    loading,
    uploadingFiles,
    labData,
    setLabData,
    imageUri,
    setImageUri,
    showDiabetes,
    showHipertension,
    showColesterol,
    hasSpecificLabs,
    handleImageOption,
    removeImage,
    handleContinue,
  };
}

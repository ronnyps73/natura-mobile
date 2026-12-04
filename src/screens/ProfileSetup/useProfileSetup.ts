import { useCallback, useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { pacienteService } from '../../services/pacienteService';
import type { ActualizarPerfilRequest } from '../../services/pacienteService';

export default function useProfileSetup(navigation: any) {
  const [selectedGender, setSelectedGender] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tienePerfilCompleto, setTienePerfilCompleto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');

  const yaCargo = useRef(false);
  useFocusEffect(
    useCallback(() => {
      verificarPerfilExistente(yaCargo.current);
      yaCargo.current = true;
    }, [])
  );

  const verificarPerfilExistente = async (silencioso = false) => {
    if (!silencioso) setIsLoading(true);
    try {
      const response = await pacienteService.getPerfil();

      if (response.success && response.data) {
        const perfil = response.data;
        setNombre(perfil.nombre || '');
        setEdad(perfil.edad ? perfil.edad.toString() : '');
        setPeso(perfil.peso ? perfil.peso.toString() : '');
        setAltura(perfil.altura ? perfil.altura.toString() : '');
        setSelectedGender(perfil.genero ? perfil.genero.toUpperCase() : null);

        const tieneNombre = perfil.nombre && perfil.nombre.trim() !== '';
        const tieneEdad = perfil.edad && perfil.edad > 0;
        const tienePeso = perfil.peso && perfil.peso > 0;
        const tieneAltura = perfil.altura && perfil.altura > 0;
        const tieneGenero = perfil.genero && perfil.genero.trim() !== '';

        const esCompleto = tieneNombre && tieneEdad && tienePeso && tieneAltura && tieneGenero;
        setTienePerfilCompleto(esCompleto);
      } else {
        setTienePerfilCompleto(false);
      }
    } catch (error) {
      console.error('❌ Error al verificar perfil:', error);
      setTienePerfilCompleto(false);
    } finally {
      if (!silencioso) setIsLoading(false);
    }
  };

  const handleGenderSelect = (gender: string) => {
    setSelectedGender(gender);
    setModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!nombre.trim() || !edad.trim() || !peso.trim() || !altura.trim()) {
      Alert.alert('Datos incompletos', 'Por favor completa todos los campos');
      return;
    }

    if (!selectedGender) {
      Alert.alert('Error', 'Selecciona un género');
      return;
    }

    setLoading(true);
    try {
      const data: ActualizarPerfilRequest = {
        nombre: nombre.trim(),
        edad: parseInt(edad),
        peso: parseFloat(peso),
        altura: parseFloat(altura),
        genero: selectedGender === 'MASCULINO' ? 'masculino' : 'femenino',
      };

      const response = await pacienteService.actualizarPerfil(data);

      if (response.success) {
        Alert.alert('¡Excelente!', 'Datos guardados correctamente');
        Keyboard.dismiss();
        setModalVisible(false);
        setTienePerfilCompleto(true);
        navigation.navigate('HasDiagnosis');
      } else {
        Alert.alert('Error', response.message || 'Error al guardar datos');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      Alert.alert('Error', 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (tienePerfilCompleto) {
      navigation.navigate('HasDiagnosis');
      return;
    }

    if (!selectedGender) {
      Alert.alert(
        'Falta información',
        'Por favor, selecciona tu género para poder personalizar tu plan.'
      );
      return;
    }

    if (!nombre.trim() || !edad.trim() || !peso.trim() || !altura.trim()) {
      Alert.alert(
        'Datos incompletos',
        'Necesitamos tus datos físicos para continuar.',
        [{ text: 'Completar ahora', onPress: () => setModalVisible(true) }]
      );
      return;
    }

    handleSaveProfile();
  };

  return {
    selectedGender,
    loading,
    isModalVisible,
    setModalVisible,
    isLoading,
    tienePerfilCompleto,
    nombre,
    setNombre,
    edad,
    setEdad,
    peso,
    setPeso,
    altura,
    setAltura,
    handleGenderSelect,
    handleSaveProfile,
    handleContinue,
  };
}

import { useCallback, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { Alert } from '../../components/AlertaPersonalizada';
import { useFocusEffect } from '@react-navigation/native';
import { calcularEdad, pacienteService } from '../../services/pacienteService';
import type { UpdatePacienteRequest } from '../../interfaces/api';
import { ErrorApi } from '../../api/errores';
import { authService } from '../../services/authService';

export default function useProfileSetup(navigation: any) {
  const [selectedGender, setSelectedGender] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tienePerfilCompleto, setTienePerfilCompleto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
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
      const token = authService.getToken();
      if (response) {
        const perfil = response;
        setNombre(perfil.nombre || '');
        setFechaNacimiento(perfil.fechaNacimiento || '');
        setEdad(calcularEdad(perfil.fechaNacimiento)?.toString() || '');
        setPeso(perfil.peso ? perfil.peso.toString() : '');
        setAltura(perfil.altura ? perfil.altura.toString() : '');
        setSelectedGender(perfil.genero ? perfil.genero.toUpperCase() : null);

        const tieneNombre = perfil.nombre && perfil.nombre.trim() !== '';
        const tieneEdad = calcularEdad(perfil.fechaNacimiento) !== null;
        const tienePeso = perfil.peso && perfil.peso > 0;
        const tieneAltura = perfil.altura && perfil.altura > 0;
        const tieneGenero = perfil.genero && perfil.genero.trim() !== '';

        const esCompleto = tieneNombre && tieneEdad && tienePeso && tieneAltura && tieneGenero;
        setTienePerfilCompleto(esCompleto);
      } else {
        setTienePerfilCompleto(false);
      }
    } catch (error) {
      if(error instanceof ErrorApi) {
        console.error('❌ Error al verificar perfil:', { ...error, message: error.message });
      }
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
    if (!nombre.trim() || !fechaNacimiento.trim() || !peso.trim() || !altura.trim()) {
      Alert.alert('Datos incompletos', 'Por favor completa todos los campos');
      return;
    }

    const edadCalculada = calcularEdad(fechaNacimiento);
    if (edadCalculada === null || edadCalculada < 1 || edadCalculada > 120) {
      Alert.alert('Fecha de nacimiento no válida', 'Ingrese una fecha válida.');
      return;
    }

    if (!selectedGender) {
      Alert.alert('Error', 'Selecciona un género');
      return;
    }

    setLoading(true);
    try {
      const data: UpdatePacienteRequest = {
        nombre: nombre.trim(),
        genero: selectedGender === 'MASCULINO' ? 'masculino' : 'femenino',
        telefono: '',
        direccion: '',
        peso: parseFloat(peso),
        altura: parseFloat(altura),
        fechaNacimiento,
      };

      const response = await pacienteService.actualizarPerfil(data);

      if (response) {
        Alert.alert('¡Excelente!', 'Datos guardados correctamente');
        Keyboard.dismiss();
        setModalVisible(false);
        setTienePerfilCompleto(true);
        navigation.navigate('HasDiagnosis');
      } else {
        Alert.alert('Error', 'Error al guardar datos');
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

    if (!nombre.trim() || !fechaNacimiento.trim() || !peso.trim() || !altura.trim()) {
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
    fechaNacimiento,
    setFechaNacimiento,
    peso,
    setPeso,
    altura,
    setAltura,
    handleGenderSelect,
    handleSaveProfile,
    handleContinue,
  };
}

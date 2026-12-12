import { useCallback, useState } from 'react';
import { Alert } from '../../components/AlertaPersonalizada';
import { useFocusEffect } from '@react-navigation/native';
import { calcularEdad, pacienteService } from '../../services/pacienteService';
import { ErrorApi } from '../../api/errores';
import type { PacienteResponse, UpdatePacienteRequest } from '../../interfaces/api';

export default function useConsultations(navigation: any) {
  const [selectedGender, setSelectedGender] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [isCompleteProfile, setIsCompleteProfile] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [paciente, setPaciente] = useState<UpdatePacienteRequest>({});


  const validateProperties = (perfil: PacienteResponse): boolean => {
    if(!perfil) return false;
    return Boolean(
        perfil.nombre?.trim() &&
        calcularEdad(perfil.fechaNacimiento) !== null &&
        perfil.peso !== null &&
        perfil.peso > 0 &&
        perfil.altura !== null &&
        perfil.altura > 0 &&
        perfil.genero?.trim()
      );
  }

  const loadProfile = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const perfil: PacienteResponse = await pacienteService.getPerfil();
      setPaciente({
        nombre: perfil.nombre || '',
        genero: perfil.genero ?? undefined,
        fechaNacimiento: perfil.fechaNacimiento ?? undefined,
        peso: perfil.peso ?? undefined,
        altura: perfil.altura ?? undefined,
      });
      setSelectedGender(perfil.genero ? perfil.genero.toUpperCase() : null);
      setIsCompleteProfile(validateProperties(perfil));
    } catch (error) {
      if (error instanceof ErrorApi) {
        Alert.alert('Error', error.message);
        console.error('Error al cargar perfil:', { ...error, message: error.message });
      } else {
        console.error('Error al cargar perfil:', error);
        Alert.alert('Error', 'No se pudieron cargar tus datos. Inténtalo nuevamente.');
      }
      setIsCompleteProfile(false);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile])
  );

  const handleGenderSelect = (gender: 'MASCULINO' | 'FEMENINO') => {
    setSelectedGender(gender);
    setPaciente((current) => ({
      ...current,
      genero: gender === 'MASCULINO' ? 'masculino' : 'femenino',
    }));
    setVisible(true);
  };

  const handleContinue = () => {
    if (isCompleteProfile) {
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

    setVisible(true);
  };

  return {
    selectedGender,
    isLoadingData,
    visible,
    setVisible,
    paciente,
    isCompleteProfile,
    loadProfile,
    handleGenderSelect,
    handleContinue,
  };
}

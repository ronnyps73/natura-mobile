import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { useNavigation, type NavigationProp, type ParamListBase } from '@react-navigation/native';
import { Alert } from '../../../components/AlertaPersonalizada';
import { ErrorApi } from '../../../api/errores';
import type { UpdatePacienteRequest } from '../../../interfaces/api';
import { pacienteService } from '../../../services/pacienteService';
import {
  erroresPacienteFormDesdeBackend,
  erroresPacienteFormVacios,
  validarPacienteForm,
} from '../../../validations/consultations.validation';
import type {
  CampoTextoPacienteForm,
  PacienteForm,
  ErroresPacienteForm,
} from '../../../validations/consultations.validation';

const crearPacienteForm = (paciente: UpdatePacienteRequest): PacienteForm => ({
  nombre: paciente.nombre ?? '',
  genero: paciente.genero,
  fechaNacimiento: paciente.fechaNacimiento ?? '',
  peso: paciente.peso === undefined ? '' : String(paciente.peso),
  altura: paciente.altura === undefined ? '' : String(paciente.altura),
});

export default function useDataModal(
  pacienteInicial: UpdatePacienteRequest,
  setVisible: (visible: boolean) => void,
  onProfileSaved: () => Promise<void>
) {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [pacienteForm, setPacienteForm] = useState<PacienteForm>(() =>
    crearPacienteForm(pacienteInicial)
  );
  const [errores, setErrores] = useState<ErroresPacienteForm>(erroresPacienteFormVacios);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPacienteForm(crearPacienteForm(pacienteInicial));
    setErrores(erroresPacienteFormVacios());
  }, [pacienteInicial]);

  const onClose = () => {
    setErrores(erroresPacienteFormVacios());
    setVisible(false);
  };

  const cambiar = (campo: CampoTextoPacienteForm, valor: string) => {
    setPacienteForm((actual) => ({ ...actual, [campo]: valor }));
    setErrores((actuales) => ({ ...actuales, [campo]: [], general: [] }));
  };

  const handleSaveProfile = async () => {
    const erroresLocales = validarPacienteForm(pacienteForm);
    if (erroresLocales) {
      setErrores(erroresLocales);
      return;
    }

    setErrores(erroresPacienteFormVacios());
    setLoading(true);
    try {
      const data: UpdatePacienteRequest = {
        nombre: pacienteForm.nombre.trim(),
        genero: pacienteForm.genero,
        fechaNacimiento: pacienteForm.fechaNacimiento.trim(),
        peso: Number(pacienteForm.peso.trim().replace(',', '.')),
        altura: Number(pacienteForm.altura.trim().replace(',', '.')),
      };

      const response = await pacienteService.actualizarPerfil(data);
      if (response) {
        Keyboard.dismiss();
        onClose();
        await onProfileSaved();
        Alert.alert('Datos guardados', 'Puede continuar con su diagnóstico');
      } else {
        Alert.alert('Error', 'Error al guardar datos');
      }
    } catch (error) {
      const erroresBackend = erroresPacienteFormDesdeBackend(error);
      if (erroresBackend) {
        setErrores(erroresBackend);
        return;
      }
      if (error instanceof ErrorApi) {
        console.error('Error al guardar perfil:', { ...error, message: error.message });
        setErrores({
          ...erroresPacienteFormVacios(),
          general: [error.message],
        });
        return;
      }
      console.error('Error inesperado:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    pacienteForm,
    cambiar,
    errores,
    loading,
    onClose,
    handleSaveProfile,
  };
}

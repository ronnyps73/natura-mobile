import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import { PRIVACY_URL, TERMS_URL } from '../../config/legal';
import { authService, AuthResponseError } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { useRouter } from 'expo-router';

export default function useLogin(navigation: any) {
  const { startSession } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegisterModalVisible, setRegisterModalVisible] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [aceptaDatosSalud, setAceptaDatosSalud] = useState(false);

  const iniciarSesion = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login(email, password);
      if (response.success && response.data) {
        const usuario = response.data.usuario;
        const pacienteId = usuario?.pacienteId;
        await startSession(response.data.token, pacienteId ? String(pacienteId) : null, usuario);
        Alert.alert('✅ Éxito', 'Login exitoso');
        router.replace('/(app)/ProfileSetup');
      } else {
        Alert.alert('Error', response?.message || 'Credenciales incorrectas');
      }
    } catch (error: any) {
      console.error('❌ Error en login:', error);
      Alert.alert(
        error instanceof AuthResponseError ? 'Respuesta inválida del servidor' : 'Error de conexión',
        error instanceof AuthResponseError
          ? error.message
          : 'No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  const registrarse = async () => {
    if (!regEmail || !regPassword || !regConfirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    if (regPassword.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (!aceptaTerminos || !aceptaDatosSalud) {
      Alert.alert(
        'Falta su aceptación',
        'Para crear su cuenta marque las dos casillas: los Términos de uso y el uso de sus datos de salud.'
      );
      return;
    }

    setLoading(true);
    try {
      const response = await authService.register(regEmail, regPassword, {
        aceptaTerminos,
        aceptaDatosSalud,
      });

      if (response.success && response.data) {
        const usuario = response.data.usuario;
        const pacienteId = usuario?.pacienteId;
        await startSession(response.data.token, pacienteId ? String(pacienteId) : null, usuario);
        Alert.alert('✅ Éxito', 'Cuenta creada correctamente');
        setRegEmail('');
        setRegPassword('');
        setRegConfirmPassword('');
        setAceptaTerminos(false);
        setAceptaDatosSalud(false);
        setRegisterModalVisible(false);
        router.replace('/(app)/ProfileSetup');
      } else {
        Alert.alert('Error', response?.message || 'Error al registrar');
      }
    } catch (error: any) {
      console.error('❌ Error en register:', error);
      Alert.alert(
        error instanceof AuthResponseError ? 'Respuesta inválida del servidor' : 'Error de conexión',
        error instanceof AuthResponseError
          ? error.message
          : 'No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    isRegisterModalVisible,
    setRegisterModalVisible,
    regEmail,
    setRegEmail,
    regPassword,
    setRegPassword,
    regConfirmPassword,
    setRegConfirmPassword,
    aceptaTerminos,
    setAceptaTerminos,
    aceptaDatosSalud,
    setAceptaDatosSalud,
    canGoBack: navigation.canGoBack?.() ?? true,
    goBack: () => navigation.goBack(),
    iniciarSesion,
    registrarse,
    abrirTerminos: () => Linking.openURL(TERMS_URL),
    abrirPrivacidad: () => Linking.openURL(PRIVACY_URL),
  };
}

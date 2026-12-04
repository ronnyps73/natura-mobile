import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import { PRIVACY_URL, TERMS_URL, TERMS_VERSION } from '../../config/legal';
import { authService, AuthResponseError } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { useRouter } from 'expo-router';
import { ErrorApi } from '../../api/errores';
import type { RegisterRequest, RegisterResponse } from '../../interfaces/auth.interface';
import {
  erroresAuthVacios,
  erroresLoginDesdeBackend,
  erroresLoginDesdeMensajes,
  erroresLoginVacios,
  normalizarErroresAuth,
  traducirErroresAuth,
  validarCamposLogin,
} from '../../utils/authValidation';
import type { ErroresFormularioAuth, ErroresLogin } from '../../utils/authValidation';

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
  const [erroresLogin, setErroresLogin] = useState<ErroresLogin>(erroresLoginVacios);
  const [erroresRegistro, setErroresRegistro] = useState<ErroresFormularioAuth>(erroresAuthVacios);

  const cambiarEmail = (value: string) => {
    setEmail(value);
    setErroresLogin((actuales) => ({ ...actuales, email: [], general: [] }));
  };

  const cambiarPassword = (value: string) => {
    setPassword(value);
    setErroresLogin((actuales) => ({ ...actuales, password: [], general: [] }));
  };

  const cambiarRegEmail = (value: string) => {
    setRegEmail(value);
    setErroresRegistro((actuales) => ({ ...actuales, email: [], general: [] }));
  };

  const cambiarRegPassword = (value: string) => {
    setRegPassword(value);
    setErroresRegistro((actuales) => ({ ...actuales, password: [], general: [] }));
  };

  const cambiarRegConfirmPassword = (value: string) => {
    setRegConfirmPassword(value);
    setErroresRegistro((actuales) => ({ ...actuales, confirmPassword: [], general: [] }));
  };

  const cambiarAceptaTerminos = (value: boolean) => {
    setAceptaTerminos(value);
    setErroresRegistro((actuales) => ({ ...actuales, general: [] }));
  };

  const cambiarAceptaDatosSalud = (value: boolean) => {
    setAceptaDatosSalud(value);
    setErroresRegistro((actuales) => ({ ...actuales, general: [] }));
  };

  const iniciarSesion = async () => {
    const erroresLocales = validarCamposLogin(email, password);
    if (erroresLocales) {
      setErroresLogin(erroresLocales);
      return;
    }

    setErroresLogin(erroresLoginVacios());
    setLoading(true);
    try {
      const response = await authService.login(email, password);
      console.log("Response: ", response);
      if (response.accessToken && response.usuario) {
        const usuario = response.usuario;
        const pacienteId = usuario?.pacienteId;
        await startSession(response.accessToken, pacienteId ? String(pacienteId) : null, usuario);
        Alert.alert('✅ Éxito', 'Login exitoso');
        router.replace('/(app)/ProfileSetup');
      } else {
        console.log("Sin accessToken o usuario en la respuesta:", response);
        setErroresLogin(erroresLoginDesdeMensajes(['Credenciales incorrectas']));
      }
    } catch (error: unknown) {
      const erroresBackend = erroresLoginDesdeBackend(error);
      console.log("! Errores del backend:", erroresBackend);
      console.log("! Error al iniciar sesión:", error);
      if (erroresBackend) {
        setErroresLogin(erroresBackend);
      } else if (error instanceof ErrorApi && error.status !== undefined && error.status >= 500) {
        console.error('Error del servidor al iniciar sesión', {
          codigo: error.codigo,
          status: error.status,
          message: error.message,
        });
        Alert.alert('Error del servidor', error.message);
      } else {
        console.error('Error inesperado al iniciar sesión', error);
        Alert.alert(
          'Error de conexión',
          'No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const registrarse = async () => {
    const erroresLocales = erroresAuthVacios();
    if (!regEmail.trim()) erroresLocales.email.push('Ingresa tu correo electrónico.');
    if (!regPassword) erroresLocales.password.push('Ingresa una contraseña.');
    if (!regConfirmPassword) erroresLocales.confirmPassword.push('Confirma tu contraseña.');
    if (erroresLocales.email.length || erroresLocales.password.length || erroresLocales.confirmPassword.length) {
      setErroresRegistro(erroresLocales);
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErroresRegistro({
        ...erroresAuthVacios(),
        confirmPassword: ['Las contraseñas no coinciden.'],
      });
      return;
    }
    if (regPassword.length < 8) {
      setErroresRegistro({
        ...erroresAuthVacios(),
        password: ['La contraseña debe tener al menos 8 caracteres.'],
      });
      return;
    }
    if (!aceptaTerminos || !aceptaDatosSalud) {
      setErroresRegistro({
        ...erroresAuthVacios(),
        general: [
          'Para crear su cuenta marque las dos casillas: los Términos de uso y el uso de sus datos de salud.',
        ],
      });
      return;
    }

    setErroresRegistro(erroresAuthVacios());
    setLoading(true);
    try {
      const registerRequest: RegisterRequest = {
        nombre: regEmail.split('@')[0],
        email: regEmail,
        password: regPassword,
        confirmPassword: regConfirmPassword,
        aceptoTerminos: aceptaTerminos,
        aceptoDatosSalud: aceptaDatosSalud,
        versionTerminos: TERMS_VERSION,
      };
      const response: RegisterResponse = await authService.register(registerRequest);

      if (response.accessToken && response.usuario) {
        const usuario = response.usuario;
        const pacienteId = usuario.paciente?.id;
        await startSession(response.accessToken, pacienteId ? String(pacienteId) : null, usuario);
        Alert.alert('✅ Éxito', 'Cuenta creada correctamente');
        setRegEmail('');
        setRegPassword('');
        setRegConfirmPassword('');
        setAceptaTerminos(false);
        setAceptaDatosSalud(false);
        setErroresRegistro(erroresAuthVacios());
        setRegisterModalVisible(false);
        router.replace('/(app)/ProfileSetup');
      } else {
        setErroresRegistro(
          traducirErroresAuth(normalizarErroresAuth(['Error al registrar']))
        );
      }
    } catch (error: unknown) {
      console.error('❌ Error en register:', error);
      if (error instanceof AuthResponseError) {
        setErroresRegistro(traducirErroresAuth(error.validationErrors));
      } else {
        Alert.alert(
          'Error de conexión',
          'No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail: cambiarEmail,
    password,
    setPassword: cambiarPassword,
    loading,
    isRegisterModalVisible,
    setRegisterModalVisible: (visible: boolean) => {
      if (visible) setErroresRegistro(erroresAuthVacios());
      setRegisterModalVisible(visible);
    },
    regEmail,
    setRegEmail: cambiarRegEmail,
    regPassword,
    setRegPassword: cambiarRegPassword,
    regConfirmPassword,
    setRegConfirmPassword: cambiarRegConfirmPassword,
    aceptaTerminos,
    setAceptaTerminos: cambiarAceptaTerminos,
    aceptaDatosSalud,
    setAceptaDatosSalud: cambiarAceptaDatosSalud,
    erroresLogin,
    erroresRegistro,
    canGoBack: navigation.canGoBack?.() ?? true,
    goBack: () => navigation.goBack(),
    iniciarSesion,
    registrarse,
    abrirTerminos: () => Linking.openURL(TERMS_URL),
    abrirPrivacidad: () => Linking.openURL(PRIVACY_URL),
  };
}

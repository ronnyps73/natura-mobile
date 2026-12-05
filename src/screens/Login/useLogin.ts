import { useState } from 'react';
import { Alert, Linking, ToastAndroid } from 'react-native';
import { PRIVACY_URL, TERMS_URL, TERMS_VERSION } from '../../config/legal';
import { authService } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { useRouter } from 'expo-router';
import { ErrorApi } from '../../api/errores';
import { extraerMensajesBackend } from '../../api/errorMessages';
import type { RegisterRequest, RegisterResponse } from '../../interfaces/auth.interface';
import {
  erroresAuthVacios,
  normalizarErroresAuth,
  traducirErroresAuth,
} from '../../validations/auth.validation';
import type { ErroresFormularioAuth } from '../../validations/auth.validation';
import {
  erroresLoginDesdeBackend,
  erroresLoginDesdeMensajes,
  erroresLoginVacios,
  validarCamposLogin,
} from '../../validations/login.validation';
import type { ErroresLogin } from '../../validations/login.validation';
import { erroresRegistroDesdeBackend, validarRegistro } from '../../validations/register.validation';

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
      if (response.accessToken && response.usuario) {
        const usuario = response.usuario;
        const pacienteId = usuario?.pacienteId;
        await startSession(response.accessToken, pacienteId ? String(pacienteId) : null, usuario);
        ToastAndroid.show('Login exitoso', 2500);
        router.replace('/(app)/ProfileSetup');
      } else {
        setErroresLogin(erroresLoginDesdeMensajes(['Información de autenticación incompleta']));
      }
    } catch (error: unknown) {
      const erroresBackend = erroresLoginDesdeBackend(error);
      if (!erroresBackend) {
        if (error instanceof ErrorApi) {
          console.error('Error al iniciar sesión', { ...error, message: error.message });
            setErroresLogin({
              ...erroresLoginVacios(),
              general: [error.message],
            });
            return;
        }
        console.error('Error inesperado al iniciar sesión', error);
        return;
      }
      setErroresLogin(erroresBackend);
    } finally {
      setLoading(false);
    }
  };

  const registrarse = async () => {
    const erroresLocales = validarRegistro({
      email: regEmail,
      password: regPassword,
      confirmPassword: regConfirmPassword,
      aceptaTerminos,
      aceptaDatosSalud,
    });
    if (erroresLocales) {
      setErroresRegistro(erroresLocales);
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
      const erroresBackend = erroresRegistroDesdeBackend(error);
      if(!erroresBackend) {
        if(error instanceof ErrorApi) {
          console.error('Error en register:', { ...error, message: error.message });
          const mensajesBackend = extraerMensajesBackend(error.detalles);
          // Alert.alert(
          //   'Error de conexión',
          //   'No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo.'
          // );
          setErroresRegistro({
            ...erroresAuthVacios(),
            general: mensajesBackend.length > 0 ? mensajesBackend : [error.message],
          });
          return;
        }
        console.error('Error inesperado en register:', error);
        return;
      }
      setErroresRegistro(erroresBackend);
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

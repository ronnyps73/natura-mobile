import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
  ActivityIndicator,
  ToastAndroid,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import DismissKeyboard from '../../components/DismissKeyboard';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './LoginScreen.styles';
import useLogin from './useLogin';

export default function LoginScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const login = useLogin(navigation);

  if(login.erroresLogin.general.length > 0) {
    const message: string = login.erroresLogin.general.join('\n');
    ToastAndroid.showWithGravityAndOffset(message, 2500, ToastAndroid.BOTTOM, 0, 100);
  }

  return (
    <SafeAreaView style={styles.container}>
      {login.canGoBack && (
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={login.goBack}>
            <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
          </TouchableOpacity>
        </View>
      )}

      <DismissKeyboard>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.topDecoration} />

          <View style={styles.content}>
            <View style={styles.headerContainer}>
              <Image
                source={require('../../../assets/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.brandText}>NaturMD</Text>
              <Text style={styles.subtitle}>Inicie sesión en su cuenta</Text>
            </View>

            <View style={styles.formContainer}>
              <TextInput
                style={[styles.input, login.erroresLogin.email.length > 0 && styles.inputError]}
                placeholder="Correo electrónico"
                placeholderTextColor={pal.textoTenue}
                keyboardType="email-address"
                autoCapitalize="none"
                value={login.email}
                onChangeText={login.setEmail}
              />
              {login.erroresLogin.email.length > 0 && (
                <Text style={styles.fieldError}>{login.erroresLogin.email.join('\n')}</Text>
              )}

              <TextInput
                style={[styles.input, login.erroresLogin.password.length > 0 && styles.inputError]}
                placeholder="Contraseña"
                placeholderTextColor={pal.textoTenue}
                secureTextEntry
                value={login.password}
                onChangeText={login.setPassword}
              />
              {login.erroresLogin.password.length > 0 && (
                <Text style={styles.fieldError}>{login.erroresLogin.password.join('\n')}</Text>
              )}
              {/* {login.erroresLogin.general.length > 0 && (
                <Text style={styles.formError}>{login.erroresLogin.general.join('\n')}</Text>
              )} */}
            </View>

            <TouchableOpacity
              style={[styles.loginButton, (!login.email || !login.password) && styles.disabledButton]}
              disabled={!login.email || !login.password || login.loading}
              onPress={login.iniciarSesion}
            >
              {login.loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.loginButtonText}>INICIAR SESIÓN</Text>
              )}
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>¿No tienes una cuenta? </Text>
              <TouchableOpacity onPress={() => login.setRegisterModalVisible(true)}>
                <Text style={styles.registerLink}>Regístrate</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.legalText}>
              Al iniciar sesión aceptas nuestros{' '}
              <Text style={styles.legalLink} onPress={login.abrirTerminos}>
                Términos de uso
              </Text>{' '}
              y nuestra{' '}
              <Text style={styles.legalLink} onPress={login.abrirPrivacidad}>
                Política de privacidad
              </Text>
              .
            </Text>
          </View>
        </KeyboardAvoidingView>
      </DismissKeyboard>

      <Modal
        animationType="slide"
        transparent
        visible={login.isRegisterModalVisible}
        onRequestClose={() => login.setRegisterModalVisible(false)}
      >
        <DismissKeyboard>
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalContent}>
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => login.setRegisterModalVisible(false)}
              >
                <Ionicons name="close" size={26} color={pal.textoSuave} />
              </TouchableOpacity>

              <Text style={styles.modalTitle}>Crear Cuenta</Text>
              <Text style={styles.modalSubtitle}>Únete a NaturMD para personalizar tu salud.</Text>

              <View style={{ width: '100%' }}>
                <TextInput
                  style={[styles.input, login.erroresRegistro.email.length > 0 && styles.inputError]}
                  placeholder="Correo electrónico"
                  placeholderTextColor={pal.textoTenue}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={login.regEmail}
                  onChangeText={login.setRegEmail}
                />
                {login.erroresRegistro.email.length > 0 && (
                  <Text style={styles.fieldError}>{login.erroresRegistro.email.join('\n')}</Text>
                )}

                <TextInput
                  style={[styles.input, login.erroresRegistro.password.length > 0 && styles.inputError]}
                  placeholder="Contraseña (mínimo 8 caracteres)"
                  placeholderTextColor={pal.textoTenue}
                  secureTextEntry
                  value={login.regPassword}
                  onChangeText={login.setRegPassword}
                />
                {login.erroresRegistro.password.length > 0 && (
                  <Text style={styles.fieldError}>{login.erroresRegistro.password.join('\n')}</Text>
                )}

                <TextInput
                  style={[
                    styles.input,
                    login.erroresRegistro.confirmPassword.length > 0 && styles.inputError,
                  ]}
                  placeholder="Confirmar Contraseña"
                  placeholderTextColor={pal.textoTenue}
                  secureTextEntry
                  value={login.regConfirmPassword}
                  onChangeText={login.setRegConfirmPassword}
                />
                {login.erroresRegistro.confirmPassword.length > 0 && (
                  <Text style={styles.fieldError}>
                    {login.erroresRegistro.confirmPassword.join('\n')}
                  </Text>
                )}
              </View>

              <Text style={styles.legalText}>
                NaturMD guarda en su cuenta los datos de salud que usted ingresa (síntomas, hábitos, respuestas de
                bienestar emocional, laboratorios y archivos) y envía el texto de su evaluación a proveedores de
                inteligencia artificial para generar su recomendación. No vendemos sus datos ni los usamos para
                publicidad. Puede borrarlos eliminando su cuenta.
              </Text>

              <TouchableOpacity
                style={styles.casillaFila}
                onPress={() => login.setAceptaTerminos(!login.aceptaTerminos)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: login.aceptaTerminos }}
              >
                <Ionicons
                  name={login.aceptaTerminos ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={login.aceptaTerminos ? pal.enlace : pal.textoSuave}
                />
                <Text style={styles.casillaTexto}>
                  Tengo 18 años o más y acepto los{' '}
                  <Text style={styles.legalLink} onPress={login.abrirTerminos}>
                    Términos de uso
                  </Text>
                  . Entiendo que NaturMD no sustituye a un médico.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.casillaFila}
                onPress={() => login.setAceptaDatosSalud(!login.aceptaDatosSalud)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: login.aceptaDatosSalud }}
              >
                <Ionicons
                  name={login.aceptaDatosSalud ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={login.aceptaDatosSalud ? pal.enlace : pal.textoSuave}
                />
                <Text style={styles.casillaTexto}>
                  Acepto que NaturMD guarde y use mis datos de salud como explica la{' '}
                  <Text style={styles.legalLink} onPress={login.abrirPrivacidad}>
                    Política de privacidad
                  </Text>
                  .
                </Text>
              </TouchableOpacity>

              {login.erroresRegistro.general.length > 0 && (
                <Text style={styles.formError}>{login.erroresRegistro.general.join('\n')}</Text>
              )}

              <TouchableOpacity
                style={[
                  styles.registerButtonModal,
                  (!login.aceptaTerminos || !login.aceptaDatosSalud) && styles.disabledButton,
                ]}
                onPress={login.registrarse}
                disabled={login.loading || !login.aceptaTerminos || !login.aceptaDatosSalud}
              >
                {login.loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.registerButtonModalText}>REGISTRARSE</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </DismissKeyboard>
      </Modal>
    </SafeAreaView>
  );
}

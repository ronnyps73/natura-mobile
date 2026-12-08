// src/components/CuentaLinks.tsx
// Opciones de la cuenta, en "Mi data" (sección "Mi cuenta"): política de privacidad,
// cerrar sesión y eliminar la cuenta. Google Play exige poder ver la política y eliminar
// la cuenta desde la app.
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, ActivityIndicator, ToastAndroid } from 'react-native';
import { Alert } from './AlertaPersonalizada';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PRIVACY_URL } from '../config/legal';
import { authService } from '../services/authService';
import { borrarPlanDiario, claveDeUsuario } from '../services/planDiarioService';
import { cancelarRecordatorios } from '../services/recordatoriosService';
import { useAuth } from '../hooks/useAuth';

import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { ErrorApi } from '../api/errores';
export default function CuentaLinks() {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const router = useRouter();
  const { endSession } = useAuth();
  const [eliminando, setEliminando] = useState(false);
  const irAlInicio = () => router.replace('/');

  const abrirPrivacidad = () => {
    Linking.openURL(PRIVACY_URL).catch(() =>
      Alert.alert('Política de privacidad', `Puedes leerla en: ${PRIVACY_URL}`)
    );
  };

  const cerrarSesion = () => {
    Alert.alert('Cerrar sesión', '¿Desea cerrar su sesión en este teléfono?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          try {
            await authService.logout();
            // Los recordatorios del plan diario no deben seguir llegando sin sesión
            // (el plan queda guardado para cuando vuelva a entrar con su cuenta)
            await cancelarRecordatorios();
            await endSession();
            irAlInicio();
            ToastAndroid.show('Sesión finalizada', 2500);
          } catch (error) {
            if(error instanceof ErrorApi){
              console.error({...error, message: error.message });
              Alert.alert(
                'Error en cerrar sesión',
                error.message
              );
              return;
            }
            Alert.alert(
              'Error en cerrar sesión',
              'No se pudo finalizar la sesión en el servidor. Error desconocido'
            );
            console.log(error);
          }
        },
      },
    ]);
  };

  const eliminar = async () => {
    setEliminando(true);
    try {
      const clave = await claveDeUsuario();
      await authService.eliminarCuenta();
      await endSession();
      // También el plan diario guardado en este teléfono y sus recordatorios
      await borrarPlanDiario(clave);
      await cancelarRecordatorios();
      Alert.alert('Cuenta eliminada', 'Tu cuenta y tus datos fueron eliminados.');
      irAlInicio();
    } catch (error: any) {
      Alert.alert('No se pudo eliminar la cuenta', error?.message || 'Intenta de nuevo en unos minutos.');
    } finally {
      setEliminando(false);
    }
  };

  const confirmarEliminacion = () => {
    Alert.alert(
      'Eliminar mi cuenta',
      'Se borrarán tu cuenta, tu perfil, tus consultas, tus planes y los archivos que subiste. Esto no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: eliminar },
      ]
    );
  };

  return (
    <View>
      <TouchableOpacity style={styles.fila} onPress={abrirPrivacidad} accessibilityRole="link">
        <Ionicons name="shield-checkmark-outline" size={22} color={pal.textoMedio} />
        <Text style={styles.texto}>Política de privacidad</Text>
        <Ionicons name="open-outline" size={18} color={pal.textoTenue} />
      </TouchableOpacity>

      <TouchableOpacity style={[styles.fila, styles.conLinea]} onPress={cerrarSesion} accessibilityRole="button">
        <Ionicons name="log-out-outline" size={22} color={pal.textoMedio} />
        <Text style={styles.texto}>Cerrar sesión</Text>
        <Ionicons name="chevron-forward" size={20} color={pal.textoTenue} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.fila, styles.conLinea]}
        onPress={confirmarEliminacion}
        disabled={eliminando}
        accessibilityRole="button"
      >
        <Ionicons name="trash-outline" size={22} color={pal.peligro} />
        <Text style={[styles.texto, styles.peligro]}>Eliminar mi cuenta</Text>
        {eliminando ? (
          <ActivityIndicator size="small" color={pal.peligro} />
        ) : (
          <Ionicons name="chevron-forward" size={20} color={pal.textoTenue} />
        )}
      </TouchableOpacity>
    </View>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    minHeight: 52,
  },
  conLinea: {
    borderTopWidth: 1,
    borderTopColor: pal.bordeSuave,
  },
  texto: {
    flex: 1,
    fontSize: 16,
    color: pal.textoMedio,
    marginLeft: 12,
  },
  peligro: {
    color: pal.peligro,
    fontWeight: '600',
  },
});

import '../src/utils/webAlert';
import React, { useEffect } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Stack, useRouter } from 'expo-router';
import { ThemeProvider, useColores } from '../src/theme/ThemeContext';
import { AuthProvider } from '../src/hooks/useAuth';
import { AlertaHost } from '../src/components/AlertaPersonalizada';
import { precargarCatalogo } from '../src/services/catalogoService';
import { sincronizarRecordatorios } from '../src/services/planDiarioService';
import { configurarRecordatorios, escucharToques } from '../src/services/recordatoriosService';

const IS_WEB = Platform.OS === 'web';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </ThemeProvider>
  );
}

function AppLayout() {
  const pal = useColores();
  const router = useRouter();

  useEffect(() => {
    precargarCatalogo();
    configurarRecordatorios();
    sincronizarRecordatorios();

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') sincronizarRecordatorios();
    });
    const dejarDeEscuchar = escucharToques(() => {
      router.navigate('/(app)/Hoy');
    });

    return () => {
      appState.remove();
      dejarDeEscuchar();
    };
  }, [router]);

  const tema = pal.esOscuro ? 'light' : 'dark';

  return (
    <View style={[styles.outer, { backgroundColor: IS_WEB ? pal.fondoExterior : pal.fondo }]}>
      <View style={[styles.phone, { backgroundColor: pal.fondo }]}>
        <StatusBar style={tema} />
        <Stack screenOptions={{ headerShown: false }} />
        <AlertaHost />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: IS_WEB ? '#E8EEF3' : '#FAFAFA',
    alignItems: IS_WEB ? 'center' : 'stretch',
  },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: IS_WEB ? 480 : undefined,
    overflow: 'hidden',
    backgroundColor: '#FAFAFA',
    ...(IS_WEB ? { boxShadow: '0 0 24px rgba(0,0,0,0.08)' } : {}),
  } as any,
});

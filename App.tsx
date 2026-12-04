// App.tsx - ORDENADO
import React, { useEffect, useRef } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import type { ParamListBase } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Platform, StyleSheet, AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, DarkTheme } from '@react-navigation/native';
import { ThemeProvider, useColores } from './src/theme/ThemeContext';

// Importamos nuestras pantallas
// import HomeScreen from './src/screens/HomeScreen';
// import LoginScreen from './src/screens/LoginScreen'; // <-- NUEVA PANTALLA
import ProfileSetupScreen from './src/screens/ProfileSetup';
import HasDiagnosisScreen from './src/screens/HasDiagnosis';
import SelectDiagnosisScreen from './src/screens/SelectDiagnosis';
import HasSymptomsScreen from './src/screens/HasSymptoms';
import SelectSymptomsScreen from './src/screens/SelectSymptoms';
import HasLabsScreen from './src/screens/HasLabs';
import LabValuesScreen from './src/screens/LabValues';
import HabitsScreen from './src/screens/Habits';
import MentalRiskScreen from './src/screens/MentalRisk';
import AnalyzingScreen from './src/screens/Analyzing'; //pag10
import RecipeResultScreen from './src/screens/RecipeResult'; //pag11
import MiPlanScreen from './src/screens/MiPlan'; // barra de abajo: Mi plan
import MiDataScreen from './src/screens/MiData'; // barra de abajo: Mi data
import EmpezarPlanScreen from './src/screens/EmpezarPlan'; // elegir horarios del plan diario
import HoyScreen from './src/screens/Hoy'; // plan diario: Día X de N, tareas y chequeo
import { precargarCatalogo } from './src/services/catalogoService';
import { sincronizarRecordatorios } from './src/services/planDiarioService';
import { configurarRecordatorios, escucharToques } from './src/services/recordatoriosService';

// Importaciones temporales para las pantallas 5 y 6 que haremos luego
// Componente fantasma para las pantallas que haremos después

const Stack = createNativeStackNavigator();
const navegacion = createNavigationContainerRef<ParamListBase>();

export default function App() {
  return (
    <ThemeProvider>
      <Aplicacion />
    </ThemeProvider>
  );
}

function Aplicacion() {
  const pal = useColores();
  const tema = {
    ...(pal.esOscuro ? DarkTheme : DefaultTheme),
    colors: {
      ...(pal.esOscuro ? DarkTheme : DefaultTheme).colors,
      background: pal.fondo,
      card: pal.tarjeta,
      text: pal.texto,
      border: pal.borde,
    },
  };
  // Trae en segundo plano las listas de síntomas y hábitos que edita el equipo de NaturMD
  useEffect(() => {
    precargarCatalogo();
  }, []);

  // Plan diario: al abrir la app (o volver a ella) se programan los recordatorios que faltan,
  // y al tocar un recordatorio se abre "Hoy" (también si la app estaba cerrada).
  const abrirHoyAlEstarLista = useRef(false);
  useEffect(() => {
    configurarRecordatorios();
    sincronizarRecordatorios();
    const alVolver = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') sincronizarRecordatorios();
    });
    const dejarDeEscuchar = escucharToques(() => {
      if (navegacion.isReady()) navegacion.navigate('Hoy');
      else abrirHoyAlEstarLista.current = true;
    });
    return () => {
      alVolver.remove();
      dejarDeEscuchar();
    };
  }, []);

  return (
    <View style={[webStyles.outer, { backgroundColor: IS_WEB ? pal.fondoExterior : pal.fondo }]}>
    <View style={[webStyles.phone, { backgroundColor: pal.fondo }]}>
    <StatusBar style={pal.esOscuro ? 'light' : 'dark'} />
    <NavigationContainer
      ref={navegacion}
      theme={tema}
      documentTitle={{ formatter: () => 'NaturMD' }}
      onReady={() => {
        if (abrirHoyAlEstarLista.current) {
          abrirHoyAlEstarLista.current = false;
          navegacion.navigate('Hoy');
        }
      }}
    >
      {/* headerShown: false oculta la barra superior fea por defecto para que nuestro diseño resalte */}
      <Stack.Navigator id="legacy-root" screenOptions={{ headerShown: false }}>
        {/* <Stack.Screen name="Home" component={HomeScreen} /> */}
        {/* <Stack.Screen name="Login" component={LoginScreen} /> */}
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        <Stack.Screen name="HasDiagnosis" component={HasDiagnosisScreen} />
        <Stack.Screen name="SelectDiagnosis" component={SelectDiagnosisScreen} />
        <Stack.Screen name="HasSymptoms" component={HasSymptomsScreen} />
        <Stack.Screen name="SelectSymptoms" component={SelectSymptomsScreen} />
        <Stack.Screen name="HasLabs" component={HasLabsScreen} />
        <Stack.Screen name="LabValues" component={LabValuesScreen} />
        <Stack.Screen name="Habits" component={HabitsScreen} />
        <Stack.Screen name="MentalRisk" component={MentalRiskScreen} />
        <Stack.Screen name="Analyzing" component={AnalyzingScreen} />
        <Stack.Screen name="RecipeResult" component={RecipeResultScreen} />
        {/* Secciones de la barra de abajo: cambian sin animación, como pestañas */}
        <Stack.Screen name="MiPlan" component={MiPlanScreen} options={{ animation: 'none' }} />
        <Stack.Screen name="MiData" component={MiDataScreen} options={{ animation: 'none' }} />
        {/* Plan diario */}
        <Stack.Screen name="EmpezarPlan" component={EmpezarPlanScreen} />
        <Stack.Screen name="Hoy" component={HoyScreen} />
      </Stack.Navigator>
    </NavigationContainer>
    </View>
    </View>
  );
}

// En web (computadora) la app se muestra en una columna de ancho de celular, centrada.
// En celulares (Android nativo, o Safari de iPhone) ocupa toda la pantalla igual que antes.
const IS_WEB = Platform.OS === 'web';
const webStyles = StyleSheet.create({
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
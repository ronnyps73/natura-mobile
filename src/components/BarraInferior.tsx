// src/components/BarraInferior.tsx
// Barra de abajo con las secciones principales: Consulta, Mi plan y Mi data.
// Se muestra en ProfileSetupScreen (Consulta), MiPlanScreen, HoyScreen y MiDataScreen.
import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';

import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
export type PestanaPrincipal = 'consulta' | 'plan' | 'data';

const PESTANAS: {
  clave: PestanaPrincipal;
  ruta: string;
  texto: string;
  icono: keyof typeof Ionicons.glyphMap;
  iconoActivo: keyof typeof Ionicons.glyphMap;
}[] = [
  { clave: 'consulta', ruta: 'ProfileSetup', texto: 'Consulta', icono: 'add-circle-outline', iconoActivo: 'add-circle' },
  { clave: 'plan', ruta: 'MiPlan', texto: 'Mi plan', icono: 'clipboard-outline', iconoActivo: 'clipboard' },
  { clave: 'data', ruta: 'MiData', texto: 'Mi data', icono: 'person-circle-outline', iconoActivo: 'person-circle' },
];

export default function BarraInferior({ actual, navigation }: { actual: PestanaPrincipal; navigation: any }) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  // Sin proveedor de zona segura (ej: pruebas) se usa 0
  const insets = useContext(SafeAreaInsetsContext);
  const abajo = Math.max(insets ? insets.bottom : 0, 8);
  // "Hoy" marca "Mi plan" como activa, pero desde ahí igual se puede volver a la lista
  const rutaActual = useRoute().name;

  return (
    <View style={[styles.barra, { paddingBottom: abajo }]} accessibilityRole="tablist">
      {PESTANAS.map((p) => {
        const activa = p.clave === actual;
        return (
          <TouchableOpacity
            key={p.clave}
            style={styles.boton}
            // pop: si esa sección ya está abierta más atrás, vuelve a ella en vez de apilar otra copia
            onPress={() => { if (rutaActual !== p.ruta) navigation.navigate(p.ruta, undefined, { pop: true }); }}
            accessibilityRole="tab"
            aria-selected={activa}
            accessibilityLabel={p.texto}
            activeOpacity={0.7}
          >
            <Ionicons name={activa ? p.iconoActivo : p.icono} size={27} color={activa ? pal.enlace : pal.textoSuave} />
            <Text style={[styles.texto, activa && styles.textoActivo]}>{p.texto}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  barra: {
    flexDirection: 'row',
    backgroundColor: pal.tarjeta,
    borderTopWidth: 1,
    borderTopColor: pal.borde,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 8,
  },
  boton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    minHeight: 52,
  },
  texto: {
    fontSize: 13,
    color: pal.textoSuave,
    marginTop: 2,
    fontWeight: '600',
  },
  textoActivo: {
    color: pal.enlace,
    fontWeight: 'bold',
  },
});

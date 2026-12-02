// src/components/SelectorHora.tsx
// Elegir una hora con − y + (cada toque mueve 30 minutos). Funciona igual en Android,
// iPhone y web, sin librerías extra.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatearHora, moverHora } from '../utils/planDiario';

import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
type Props = {
  etiqueta: string;
  hora: string;
  onCambiar: (hora: string) => void;
  onQuitar?: () => void;
};

export default function SelectorHora({ etiqueta, hora, onCambiar, onQuitar }: Props) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  return (
    <View style={styles.fila}>
      <Text style={styles.etiqueta} numberOfLines={2}>{etiqueta}</Text>
      <View style={styles.control}>
        <TouchableOpacity
          style={styles.paso}
          onPress={() => onCambiar(moverHora(hora, -30))}
          accessibilityRole="button"
          accessibilityLabel={`${etiqueta}: 30 minutos antes`}
        >
          <Ionicons name="remove" size={22} color={pal.enlace} />
        </TouchableOpacity>
        <Text style={styles.hora} accessibilityLiveRegion="polite">{formatearHora(hora)}</Text>
        <TouchableOpacity
          style={styles.paso}
          onPress={() => onCambiar(moverHora(hora, 30))}
          accessibilityRole="button"
          accessibilityLabel={`${etiqueta}: 30 minutos después`}
        >
          <Ionicons name="add" size={22} color={pal.enlace} />
        </TouchableOpacity>
      </View>
      {onQuitar ? (
        <TouchableOpacity
          style={styles.quitar}
          onPress={onQuitar}
          accessibilityRole="button"
          accessibilityLabel={`Quitar ${etiqueta}`}
        >
          <Ionicons name="close" size={20} color={pal.textoTenue} />
        </TouchableOpacity>
      ) : (
        <View style={styles.quitar} />
      )}
    </View>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  etiqueta: { flex: 1, flexShrink: 1, fontSize: 15, color: pal.textoMedio, fontWeight: '600', marginRight: 6 },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: pal.acentoSuave,
    borderRadius: 24,
  },
  paso: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  hora: { minWidth: 96, textAlign: 'center', fontSize: 16, fontWeight: 'bold', color: pal.enlace },
  quitar: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: 2 },
});

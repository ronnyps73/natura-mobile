// src/components/AgendarCita.tsx
// Sugerencia de agendar cita con el equipo de atención de NaturMD por WhatsApp, con el
// mensaje ya escrito (plan y día). Se muestra en "Hoy" cuando el paciente se siente peor,
// sigue igual desde la mitad del plan o terminó sin mejoría.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Alert } from './AlertaPersonalizada';
import { Ionicons } from '@expo/vector-icons';
import { linkWhatsappCita, telefonoCitasFormateado } from '../config/contacto';

import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
type Props = {
  motivo: 'peor' | 'sin_mejoria' | 'fin';
  titulo: string;
  dia: number;
  dias: number;
  telefono?: string | null;
};

export default function AgendarCita({ motivo, titulo, dia, dias, telefono }: Props) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  // Espacios que no se cortan: el número se lee en una sola línea
  const numero = telefonoCitasFormateado(telefono).replace(/ /g, '\u00A0');

  const mensaje =
    motivo === 'fin'
      ? `Hola, quisiera agendar una cita con NaturMD. Terminé mi plan de NaturMD de ${dias} días (${titulo}) y no noté mejoría.`
      : `Hola, quisiera agendar una cita con NaturMD. Estoy siguiendo mi plan de NaturMD (${titulo}), voy en el día ${dia} de ${dias} y ${
          motivo === 'peor' ? 'me siento peor' : 'no noto mejoría'
        }.`;

  const intro =
    motivo === 'peor'
      ? 'Lamentamos que se sienta peor. Le sugerimos agendar una cita con NaturMD para revisar su caso.'
      : motivo === 'sin_mejoria'
      ? 'Si no nota mejoría, puede agendar una cita con NaturMD para revisar su caso.'
      : 'Le sugerimos agendar una cita con NaturMD para revisar su caso.';

  const abrir = () => {
    Linking.openURL(linkWhatsappCita(mensaje, telefono)).catch(() =>
      Alert.alert('No se pudo abrir WhatsApp', `Escriba o llame al ${numero} para agendar su cita.`)
    );
  };

  return (
    <View style={styles.caja}>
      <Text style={styles.intro}>{intro}</Text>
      {motivo === 'peor' && (
        <Text style={styles.texto}>
          Si cree que el remedio le cae mal, deje de tomarlo hasta consultar con un profesional de la salud.
        </Text>
      )}
      <Text style={styles.texto}>
        Las citas se agendan con su equipo de secretaría, por WhatsApp o llamada al {numero}.
      </Text>
      <TouchableOpacity
        style={styles.boton}
        onPress={abrir}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Agendar cita por WhatsApp"
      >
        <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
        <Text style={styles.botonTexto}>AGENDAR POR WHATSAPP</Text>
      </TouchableOpacity>
      {motivo !== 'sin_mejoria' && (
        <View style={styles.urgencia}>
          <Ionicons name="warning-outline" size={16} color={pal.peligroFuerte} />
          <Text style={styles.urgenciaTexto}>
            Si tiene un síntoma fuerte o que le preocupa (dolor de pecho, dificultad para respirar, sangrado o
            desmayo), llame al número de emergencias de su país (911 en Estados Unidos) o vaya a urgencias.
          </Text>
        </View>
      )}
    </View>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  caja: {
    backgroundColor: pal.avisoFondo,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: pal.avisoBorde,
    padding: 14,
    marginTop: 14,
  },
  intro: { fontSize: 15, color: pal.avisoTextoSuave, fontWeight: '600', lineHeight: 21 },
  texto: { fontSize: 14, color: pal.avisoTextoSuave, lineHeight: 20, marginTop: 8 },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#128C7E',
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 14,
    gap: 8,
  },
  botonTexto: { color: '#FFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 0.5 },
  urgencia: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 12, gap: 6 },
  urgenciaTexto: { flex: 1, fontSize: 13, color: pal.peligroFuerte, lineHeight: 18 },
});

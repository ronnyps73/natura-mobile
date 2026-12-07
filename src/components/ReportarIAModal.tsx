// src/components/ReportarIAModal.tsx
// Permite reportar contenido generado por IA sin salir de la app (requisito de Google Play).
import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { iaService } from '../services/iaService';
import { Alert } from './AlertaPersonalizada';

import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
type Props = {
  visible: boolean;
  tipo: 'recomendacion' | 'chat';
  contenido: string;
  onClose: () => void;
};

const MOTIVOS = [
  { id: 'ofensivo', texto: 'Es ofensivo o inapropiado' },
  { id: 'peligroso', texto: 'Puede ser peligroso para la salud' },
  { id: 'incorrecto', texto: 'Es incorrecto o no tiene sentido' },
  { id: 'otro', texto: 'Otro motivo' },
];

export default function ReportarIAModal({ visible, tipo, contenido, onClose }: Props) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const [motivo, setMotivo] = useState<string | null>(null);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cerrar = () => {
    setMotivo(null);
    setComentario('');
    onClose();
  };

  const enviar = async () => {
    if (!motivo) return;
    setEnviando(true);
    try {
      await iaService.reportarContenido({ tipo, motivo, comentario: comentario.trim(), contenido });
      cerrar();
      Alert.alert('Reporte enviado', 'Gracias. Revisaremos este contenido.');
    } catch (error: any) {
      Alert.alert('No se pudo enviar el reporte', error?.message || 'Intenta de nuevo en unos minutos.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={cerrar}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Reportar contenido</Text>
            <TouchableOpacity onPress={cerrar} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={26} color={pal.textoSuave} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            {tipo === 'chat'
              ? '¿Qué problema tiene esta respuesta?'
              : '¿Qué problema tiene esta recomendación?'}
          </Text>

          {MOTIVOS.map((m) => {
            const activo = motivo === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                style={[styles.option, activo && styles.optionActive]}
                onPress={() => setMotivo(m.id)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={activo ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={activo ? pal.enlace : pal.textoTenue}
                />
                <Text style={styles.optionText}>{m.texto}</Text>
              </TouchableOpacity>
            );
          })}

          <TextInput
            style={styles.input}
            placeholder="Detalles (opcional)"
            placeholderTextColor={pal.textoTenue}
            value={comentario}
            onChangeText={setComentario}
            multiline
            maxLength={500}
          />

          <TouchableOpacity
            style={[styles.button, (!motivo || enviando) && styles.buttonDisabled]}
            onPress={enviar}
            disabled={!motivo || enviando}
          >
            {enviando ? (
              <ActivityIndicator color={pal.sobreMarca} />
            ) : (
              <Text style={styles.buttonText}>ENVIAR REPORTE</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: pal.velo,
  },
  sheet: {
    backgroundColor: pal.tarjeta,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 22,
    paddingBottom: 32,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: pal.texto,
  },
  subtitle: {
    fontSize: 15,
    color: pal.textoSuave,
    marginBottom: 4,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: pal.borde,
    borderRadius: 10,
  },
  optionActive: {
    borderColor: '#7EBAE4',
    backgroundColor: pal.acentoSuave,
  },
  optionText: {
    fontSize: 15,
    color: pal.textoMedio,
    flex: 1,
  },
  input: {
    minHeight: 70,
    borderWidth: 1,
    borderColor: pal.borde,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: pal.textoMedio,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#7EBAE4',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: pal.sobreMarca,
    letterSpacing: 1,
  },
});

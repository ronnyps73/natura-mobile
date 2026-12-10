import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useColores } from '../../../theme/ThemeContext';

type CampoFechaProps = {
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  error?: boolean;
};

function parsearFecha(value: string): Date | null {
  const [anio, mes, dia] = value.slice(0, 10).split('-').map(Number);
  if (!anio || !mes || !dia) return null;

  const fecha = new Date(anio, mes - 1, dia);
  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) return null;

  return fecha;
}

function formatoIso(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function formatoVisible(fecha: Date): string {
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${fecha.getFullYear()}`;
}

export default function CampoFecha({ value, onChange, editable, error = false }: CampoFechaProps) {
  const pal = useColores();
  const [visible, setVisible] = useState(false);
  const [fechaTemporal, setFechaTemporal] = useState(() => parsearFecha(value) || new Date());
  const fechaActual = new Date();
  const fechaMinima = new Date(fechaActual.getFullYear() - 120, fechaActual.getMonth(), fechaActual.getDate());
  const fechaMaxima = fechaActual;
  const fecha = parsearFecha(value);

  const abrir = () => {
    if (!editable) return;
    const inicial = fecha || new Date();

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: inicial,
        mode: 'date',
        minimumDate: fechaMinima,
        maximumDate: fechaMaxima,
        onChange: (_event, seleccionada) => {
          if (seleccionada) onChange(formatoIso(seleccionada));
        },
      });
      return;
    }

    setFechaTemporal(inicial);
    setVisible(true);
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.campoFecha,
          { backgroundColor: pal.campo, borderColor: error ? '#B42318' : pal.borde },
        ]}
        onPress={abrir}
        disabled={!editable}
        accessibilityRole="button"
        accessibilityLabel={fecha ? `Fecha de nacimiento ${formatoVisible(fecha)}` : 'Seleccionar fecha de nacimiento'}
      >
        <Text style={[styles.textoFecha, { color: fecha ? pal.textoMedio : pal.textoTenue }]}>
          {fecha ? formatoVisible(fecha) : 'YYYY-MM-DD'}
        </Text>
        <Ionicons name="calendar-outline" size={20} color={pal.textoTenue} />
      </TouchableOpacity>

      {Platform.OS === 'ios' && (
        <Modal
          visible={visible}
          transparent
          animationType="slide"
          onRequestClose={() => setVisible(false)}
        >
          <Pressable style={styles.fondoModal} onPress={() => setVisible(false)}>
            <Pressable
              style={[styles.modal, { backgroundColor: pal.tarjeta }]}
              onPress={(event) => event.stopPropagation()}
            >
              <View style={styles.encabezadoModal}>
                <Text style={[styles.tituloModal, { color: pal.texto }]}>Fecha de nacimiento</Text>
                <TouchableOpacity
                  onPress={() => {
                    onChange(formatoIso(fechaTemporal));
                    setVisible(false);
                  }}
                  accessibilityRole="button"
                >
                  <Text style={[styles.botonListo, { color: pal.enlace }]}>Listo</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={fechaTemporal}
                mode="date"
                display="spinner"
                minimumDate={fechaMinima}
                maximumDate={fechaMaxima}
                onChange={(_event, seleccionada) => {
                  if (seleccionada) setFechaTemporal(seleccionada);
                }}
              />
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  campoFecha: {
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textoFecha: {
    fontSize: 15,
  },
  fondoModal: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modal: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  encabezadoModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tituloModal: {
    fontSize: 16,
    fontWeight: '600',
  },
  botonListo: {
    fontSize: 16,
    fontWeight: '600',
  },
});

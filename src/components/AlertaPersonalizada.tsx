import React, { useSyncExternalStore } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { AlertButton, AlertOptions } from 'react-native';
import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';

type DatosAlerta = {
  title: string;
  message?: string;
  buttons: AlertButton[];
  options?: AlertOptions;
};

let alertaActual: DatosAlerta | null = null;
const colaAlertas: DatosAlerta[] = [];
const suscriptores = new Set<() => void>();

function notificarCambio() {
  suscriptores.forEach((suscriptor) => suscriptor());
}

function suscribir(suscriptor: () => void) {
  suscriptores.add(suscriptor);
  return () => suscriptores.delete(suscriptor);
}

function obtenerAlerta() {
  return alertaActual;
}

function mostrarAlerta(title: string, message?: string, buttons?: AlertButton[], options?: AlertOptions) {
  const nuevaAlerta: DatosAlerta = {
    title,
    message,
    buttons: buttons?.length ? buttons : [{ text: 'Aceptar' }],
    options,
  };

  if (alertaActual) {
    colaAlertas.push(nuevaAlerta);
  } else {
    alertaActual = nuevaAlerta;
    notificarCambio();
  }
}

function cerrarAlerta() {
  const cerrada = alertaActual;
  alertaActual = colaAlertas.shift() ?? null;
  notificarCambio();
  cerrada?.options?.onDismiss?.();
}

export const Alert = {
  alert: mostrarAlerta,
};

export function AlertaHost() {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const alerta = useSyncExternalStore(suscribir, obtenerAlerta, obtenerAlerta);

  if (!alerta) return null;

  const cerrarSiPermitido = () => {
    if (alerta.options?.cancelable) cerrarAlerta();
  };

  const seleccionar = (button: AlertButton) => {
    try {
      button.onPress?.();
    } finally {
      cerrarAlerta();
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={cerrarSiPermitido}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={cerrarSiPermitido}
          accessibilityRole="button"
          accessibilityLabel="Cerrar alerta"
        />
        <View style={styles.card} accessibilityRole="alert">
          <Text style={styles.title}>{alerta.title}</Text>
          {alerta.message ? <Text style={styles.message}>{alerta.message}</Text> : null}
          <View style={[styles.buttons, alerta.buttons.length > 2 && styles.buttonsStacked]}>
            {alerta.buttons.map((button, index) => {
              const destructive = button.style === 'destructive';
              const cancel = button.style === 'cancel';
              return (
                <Pressable
                  key={`${button.text || 'button'}-${index}`}
                  accessibilityRole="button"
                  onPress={() => seleccionar(button)}
                  style={[
                    styles.button,
                    alerta.buttons.length > 2 && styles.buttonStacked,
                    cancel && styles.cancelButton,
                    destructive && styles.destructiveButton,
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      cancel && styles.cancelText,
                      destructive && styles.destructiveText,
                    ]}
                  >
                    {button.text || 'Aceptar'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: pal.velo,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    padding: 22,
    borderRadius: 18,
    backgroundColor: pal.tarjeta,
    shadowColor: pal.sombra,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    color: pal.texto,
    fontSize: 18,
    fontWeight: '700',
  },
  message: {
    marginTop: 9,
    color: pal.textoSuave,
    fontSize: 15,
    lineHeight: 21,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 22,
  },
  buttonsStacked: {
    flexDirection: 'column',
  },
  button: {
    minHeight: 42,
    minWidth: 92,
    paddingHorizontal: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pal.marca,
  },
  buttonStacked: {
    width: '100%',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: pal.borde,
    backgroundColor: pal.campo,
  },
  destructiveButton: {
    borderWidth: 1,
    borderColor: pal.peligro,
    backgroundColor: 'transparent',
  },
  buttonText: {
    color: pal.sobreMarca,
    fontSize: 14,
    fontWeight: '600',
  },
  cancelText: {
    color: pal.textoMedio,
  },
  destructiveText: {
    color: pal.peligro,
  },
});

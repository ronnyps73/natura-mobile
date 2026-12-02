// src/utils/webAlert.js
// En web, Alert.alert de React Native no muestra nada (es un no-op).
// Este parche lo reemplaza por window.alert / window.confirm solo en web,
// para que los avisos y los botones con onPress sigan funcionando.
import { Alert, Platform } from 'react-native';

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = (title, message, buttons) => {
    const text = [title, message].filter(Boolean).join('\n\n');

    if (!buttons || buttons.length === 0) {
      window.alert(text);
      return;
    }

    if (buttons.length === 1) {
      window.alert(text);
      buttons[0].onPress && buttons[0].onPress();
      return;
    }

    // 2+ botones: Aceptar = último botón que no sea "cancel"; Cancelar = botón "cancel"
    const cancel = buttons.find((b) => b.style === 'cancel');
    const confirm = [...buttons].reverse().find((b) => b.style !== 'cancel') || buttons[buttons.length - 1];

    if (window.confirm(text)) {
      confirm.onPress && confirm.onPress();
    } else if (cancel && cancel.onPress) {
      cancel.onPress();
    }
  };
}

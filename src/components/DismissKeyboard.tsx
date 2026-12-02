// src/components/DismissKeyboard.tsx
// En celular: tocar fuera de un campo cierra el teclado.
// En web: NO envuelve nada, porque Keyboard.dismiss() quita el foco
// del input en cada clic y no deja escribir.
import React from 'react';
import { Keyboard, Platform, TouchableWithoutFeedback } from 'react-native';

export default function DismissKeyboard({ children }: { children: React.ReactElement }) {
  if (Platform.OS === 'web') return children;
  return (
    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} accessible={false}>
      {children}
    </TouchableWithoutFeedback>
  );
}

import React from 'react';
import { TextInput } from 'react-native';
import { useColores } from '../../../theme/ThemeContext';

type CampoFechaProps = {
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  error?: boolean;
};

export default function CampoFecha({ value, onChange, editable, error = false }: CampoFechaProps) {
  const pal = useColores();

  return (
    <TextInput
      style={{
        backgroundColor: pal.campo,
        borderColor: error ? '#B42318' : pal.borde,
        color: pal.textoMedio,
        borderRadius: 12,
        padding: 13,
        borderWidth: 1,
        fontSize: 15,
        opacity: editable ? 1 : 0.6,
      }}
      value={value}
      onChangeText={onChange}
      placeholder="AAAA-MM-DD"
      placeholderTextColor={pal.textoTenue}
      editable={editable}
    />
  );
}

// src/theme/ThemeContext.tsx
// Modo de apariencia: "sistema" (sigue el del teléfono), "claro" u "oscuro".
// La elección se guarda en el teléfono y se cambia desde Mi data (perfil).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { CLARA, OSCURA, Paleta } from './paletas';
import { getAppearanceSetting, saveAppearanceSetting } from '../storage/settings.storage';

export type ModoApariencia = 'sistema' | 'claro' | 'oscuro';

type Valor = {
  colores: Paleta;
  modo: ModoApariencia;
  cambiarModo: (m: ModoApariencia) => void;
};

const Contexto = createContext<Valor>({ colores: CLARA, modo: 'sistema', cambiarModo: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const sistema = useColorScheme();
  const [modo, setModo] = useState<ModoApariencia>('sistema');

  useEffect(() => {
    getAppearanceSetting()
      .then((v) => {
        if (v === 'claro' || v === 'oscuro' || v === 'sistema') setModo(v);
      })
      .catch(() => {});
  }, []);

  const cambiarModo = useCallback((m: ModoApariencia) => {
    setModo(m);
    saveAppearanceSetting(m).catch(() => {});
  }, []);

  const oscuro = modo === 'oscuro' || (modo === 'sistema' && sistema === 'dark');
  const valor = useMemo(
    () => ({ colores: oscuro ? OSCURA : CLARA, modo, cambiarModo }),
    [oscuro, modo, cambiarModo]
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useTema = () => useContext(Contexto);
export const useColores = () => useContext(Contexto).colores;

// Crea los estilos de una pantalla con la paleta actual (se recalculan solo al cambiar de modo)
export function useEstilos<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  crear: (c: Paleta) => T
): T {
  const c = useColores();
  return useMemo(() => crear(c), [c, crear]);
}

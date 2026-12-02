// src/services/catalogoService.ts
// Trae del backend las listas de síntomas y hábitos por diagnóstico (GET /api/catalogo)
// que el NaturMD edita en /admin/catalogo.html.
// - Al abrir la app se pide en segundo plano (App.tsx) y se guarda en el teléfono.
// - Si no hay internet, se usa la última copia guardada; si no hay ninguna, las
//   pantallas usan las listas que trae la app (src/config/...). Nunca bloquea al paciente.
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';
import { Catalogo, catalogoDesdeRespuesta } from '../config/catalogo';

const CLAVE_GUARDADA = '@naturmd/catalogo-sintomas-habitos';
const ESPERA_MAXIMA_MS = 8000;
const REFRESCAR_CADA_MS = 30 * 60 * 1000;

let catalogoActual: Catalogo | null = null;
let ultimaConsulta = 0;
let cargaEnCurso: Promise<Catalogo | null> | null = null;
const oyentes = new Set<(catalogo: Catalogo | null) => void>();

function publicar(catalogo: Catalogo) {
  catalogoActual = catalogo;
  oyentes.forEach((avisar) => {
    try {
      avisar(catalogo);
    } catch (e) {
      // una pantalla que ya se cerró no debe romper a las demás
    }
  });
}

async function leerCopiaGuardada(): Promise<void> {
  if (catalogoActual) return;
  try {
    const texto = await AsyncStorage.getItem(CLAVE_GUARDADA);
    const catalogo = texto ? catalogoDesdeRespuesta(JSON.parse(texto)) : null;
    if (catalogo && !catalogoActual) publicar(catalogo);
  } catch (e) {
    // sin copia guardada: se usan las listas de la app
  }
}

async function pedirAlServidor(): Promise<void> {
  const controlador = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const temporizador = setTimeout(() => controlador?.abort(), ESPERA_MAXIMA_MS);
  try {
    const respuesta = await fetch(`${API_URL}/catalogo`, controlador ? { signal: controlador.signal } : undefined);
    if (!respuesta.ok) return;
    const json = await respuesta.json();
    const catalogo = catalogoDesdeRespuesta(json && json.data);
    if (!catalogo) return;
    publicar(catalogo);
    AsyncStorage.setItem(CLAVE_GUARDADA, JSON.stringify(json.data)).catch(() => {});
  } finally {
    clearTimeout(temporizador);
  }
}

// Carga el catálogo: primero la copia guardada en el teléfono y después la del servidor.
// Nunca lanza error.
export function precargarCatalogo(): Promise<Catalogo | null> {
  if (cargaEnCurso) return cargaEnCurso;
  ultimaConsulta = Date.now();
  cargaEnCurso = (async () => {
    await leerCopiaGuardada();
    try {
      await pedirAlServidor();
    } catch (e) {
    }
    return catalogoActual;
  })().finally(() => {
    cargaEnCurso = null;
  });
  return cargaEnCurso;
}

// Para las pantallas: devuelve el catálogo del servidor, o null mientras no haya
// (en ese caso las funciones de src/config usan las listas de la app).
export function useCatalogo(): Catalogo | null {
  const [catalogo, setCatalogo] = useState<Catalogo | null>(catalogoActual);

  useEffect(() => {
    oyentes.add(setCatalogo);
    if (catalogoActual) setCatalogo(catalogoActual);
    if (!catalogoActual || Date.now() - ultimaConsulta > REFRESCAR_CADA_MS) {
      precargarCatalogo();
    }
    return () => {
      oyentes.delete(setCatalogo);
    };
  }, []);

  return catalogo;
}

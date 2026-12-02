// src/config/emocionesPorDiagnostico.ts
// Preguntas de la pantalla "FACTORES DE RIESGO Y MENTAL" según el diagnóstico del paciente
// (pedido de NaturMD: que también esta pantalla sea personalizada).
//
// Reglas para escribirlas (política de Google Play sobre información de salud engañosa:
// no se permiten afirmaciones que contradigan el consenso médico o puedan causar daño):
// - Se dicen como experiencia del paciente ("Me agota controlar mi diabetes"), nunca como
//   causa de la enfermedad ("su diabetes viene de una tristeza"). No usar biodescodificación.
// - Solo para diagnósticos donde hay respaldo de que el estrés o el ánimo influyen.
// - Si una pregunta ya está en la lista general, usar exactamente el mismo texto.
//
// Estas listas viven también en el backend (catalogo_diagnosticos.emociones) y el equipo de NaturMD las
// edita en /admin/catalogo.html; la app usa las del servidor y estas si no hay conexión.

import { diagnosticosReconocidos, normalizarTexto } from './sintomasPorDiagnostico';
import type { Catalogo } from './catalogo';

export type SeccionEmocional = {
  diagnostico: string;
  opciones: string[];
};

// Opciones de siempre (no dependen del diagnóstico). "Sufro de maltrato" y "Siento tristeza
// constante" muestran el aviso con líneas de ayuda; por eso no se cambian desde el panel.
export const OPCIONES_EMOCIONALES_GENERALES: string[] = [
  'Perdí a un familiar/ser querido', 'Divorcio o Separación',
  'Sufro de maltrato', 'Estrés laboral o económico',
  'Siento tristeza constante', 'Sufro de mucha ansiedad',
  'Me siento muy solo/a',
];

export const NINGUNA_OPCION_EMOCIONAL = 'Ninguna de las anteriores';

export const EMOCIONES_POR_DIAGNOSTICO: Record<string, string[]> = {
  // Fuente: Asociación Americana de Diabetes, Standards of Care – atención psicosocial
  // (agotamiento por la diabetes, miedo a la hipoglucemia, depresión y adherencia)
  'Diabetes': ['Me agota controlar mi diabetes', 'Me da miedo que me baje el azúcar', 'Me desanima seguir mis cuidados'],
  // Fuente: Asociación Americana del Corazón, declaración científica 2021 (estrés crónico,
  // enojo, ansiedad y pesimismo se asocian con presión alta y enfermedad del corazón)
  'Presión Alta': ['Me enojo o me irrito con facilidad', 'Vivo preocupado/a casi todo el día'],
  'Cardiopatía': ['Me enojo o me irrito con facilidad', 'Vivo preocupado/a casi todo el día', 'Suelo pensar que todo saldrá mal'],
  // Fuente: MedlinePlus – Colesterol (el estrés sube hormonas que elevan el colesterol malo)
  'Colesterol Alto': ['Vivo preocupado/a casi todo el día'],
  // Fuente: MedlinePlus – Úlcera péptica (el estrés no causa úlceras, pero puede empeorarlas)
  'Gastritis / Úlcera': ['Los nervios me empeoran el estómago'],
  // Fuente: MedlinePlus – Síndrome del intestino irritable (manejo del estrés) y Enfermedad de Crohn
  'Colitis / Colon Irritable': ['Los nervios me empeoran el estómago'],
  // Fuente: MedlinePlus – Migraña (el estrés y la ansiedad pueden desencadenarla)
  'Migraña Crónica': ['El estrés me provoca dolores de cabeza'],
  // Fuente: MedlinePlus – Insomnio (estrés, presiones familiares o un evento traumático)
  'Insomnio Crónico': ['No puedo dejar de pensar al acostarme', 'Pasé por algo muy fuerte hace poco'],
  // Fuente: MedlinePlus – Psoriasis (el estrés puede desencadenarla)
  'Psoriasis': ['El estrés me empeora la piel'],
  // Fuente: MedlinePlus – Enfermedades de la próstata (el estrés emocional puede llevar a prostatitis crónica)
  'Problemas de Próstata': ['Vivo preocupado/a casi todo el día'],
  // Fuente: MedlinePlus – Fatiga y EM/SFC (el estrés emocional puede causar o empeorar la fatiga)
  'Fatiga Crónica': ['El estrés me deja agotado/a'],
  // Fuente: MedlinePlus – Fibromialgia (estrés, ansiedad y depresión; aprender a manejar el estrés)
  'Fibromialgia': ['El estrés me aumenta el dolor'],
  // Fuente: MedlinePlus – Lupus (manejar el estrés que causa tener lupus) y Parkinson (depresión)
  'Lupus': ['Me estresa vivir con mi enfermedad'],
  'Parkinson': ['Me estresa vivir con mi enfermedad'],
  // Fuente: MedlinePlus – Fibroides uterinos (apoyo emocional si hay síntomas crónicos)
  'Miomas / Endometriosis': ['Me estresa vivir con mi enfermedad'],
  // Fuente: guía NCCN de manejo del malestar emocional en cáncer (se recomienda preguntarlo a todos)
  'Cáncer': ['Tengo mucho miedo por mi diagnóstico', 'Me estresa vivir con mi enfermedad'],
  'Cáncer de Pulmón': ['Tengo mucho miedo por mi diagnóstico', 'Me estresa vivir con mi enfermedad'],
  // Fuente: lista general (miedo a la falta de aire en enfermedades respiratorias); conviene que el equipo de NaturMD la revise
  'Asma': ['Me da miedo quedarme sin aire'],
  'EPOC (Pulmones)': ['Me da miedo quedarme sin aire'],
  'Fibrosis Pulmonar': ['Me da miedo quedarme sin aire'],
  // Fuente: lista general (malestar con el propio peso); conviene que el equipo de NaturMD la revise
  'Obesidad': ['Me siento mal con mi cuerpo o mi peso'],
};

// Una sección por diagnóstico reconocido, sin repetir opciones entre secciones ni con la
// lista general. catalogo: listas del servidor (null o sin pasar = las de este archivo).
export function armarFactoresEmocionales(
  diagnosticos: string[] = [],
  otros: string = '',
  catalogo?: Catalogo | null
): SeccionEmocional[] {
  // Un servidor viejo (sin preguntas emocionales) no debe dejar la pantalla sin personalizar
  const usarServidor = Boolean(catalogo && catalogo.emocionesDelServidor);
  const yaMostradas = new Set<string>(
    [...OPCIONES_EMOCIONALES_GENERALES, NINGUNA_OPCION_EMOCIONAL].map(normalizarTexto)
  );
  const secciones: SeccionEmocional[] = [];

  diagnosticosReconocidos(diagnosticos, otros, catalogo).forEach((clave) => {
    const lista = usarServidor && catalogo
      ? (catalogo.diagnosticos[clave] ? catalogo.diagnosticos[clave].emociones : [])
      : (EMOCIONES_POR_DIAGNOSTICO[clave] || []);
    const opciones = lista.filter((opcion) => {
      const normalizada = normalizarTexto(opcion);
      if (!normalizada || yaMostradas.has(normalizada)) return false;
      yaMostradas.add(normalizada);
      return true;
    });
    if (opciones.length > 0) secciones.push({ diagnostico: clave, opciones });
  });

  return secciones;
}

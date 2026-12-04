// src/config/catalogo.ts
// Catálogo de síntomas y hábitos que manda el backend (GET /api/catalogo).
// El NaturMD lo edita en el panel /admin/catalogo.html, así los cambios llegan
// a la app sin publicar otra versión.
// Si no hay catálogo (sin internet o servidor sin actualizar), las funciones de
// sintomasPorDiagnostico.ts y habitosPorDiagnostico.ts usan las listas que trae la app.

export type ReglaCatalogo = {
  palabras: string[];
  habitos: string[];
};

export type DiagnosticoCatalogo = {
  sintomas: string[];
  alias: string[];
  habitos: string[];
  // Preguntas de "Factores de riesgo y mental" para este diagnóstico
  emociones: string[];
};

export type Catalogo = {
  version: string | null;
  sintomasGenerales: string[];
  habitosGenerales: string[];
  reglasHabitos: ReglaCatalogo[];
  // La clave es el nombre del diagnóstico, igual al botón de la app (ej: 'Diabetes')
  diagnosticos: Record<string, DiagnosticoCatalogo>;
  // false si el servidor todavía no manda preguntas emocionales (backend sin actualizar):
  // en ese caso se usan las de la app
  emocionesDelServidor: boolean;
};

const MAX_ITEMS = 80;
const MAX_LARGO = 120;

function listaDeTextos(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  return valor
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, MAX_LARGO))
    .filter(Boolean)
    .slice(0, MAX_ITEMS);
}

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

// Revisa la respuesta del servidor y la deja con la forma que usa la app.
// Devuelve null si no sirve (y entonces se usan las listas de la app).
export function catalogoDesdeRespuesta(datos: unknown): Catalogo | null {
  if (!esRegistro(datos) || !Array.isArray(datos.diagnosticos)) return null;
  const generales = esRegistro(datos.generales) ? datos.generales : {};

  const diagnosticos: Record<string, DiagnosticoCatalogo> = {};
  let emocionesDelServidor = false;
  datos.diagnosticos.forEach((valor: unknown) => {
    if (!esRegistro(valor) || typeof valor.clave !== 'string' || !valor.clave.trim()) return;
    const clave = valor.clave.trim();
    if (Array.isArray(valor.emociones)) emocionesDelServidor = true;
    diagnosticos[clave] = {
      sintomas: listaDeTextos(valor.sintomas),
      alias: listaDeTextos(valor.alias),
      habitos: listaDeTextos(valor.habitos),
      emociones: listaDeTextos(valor.emociones),
    };
  });
  if (Object.keys(diagnosticos).length === 0) return null;

  const reglasHabitos: ReglaCatalogo[] = [];
  const reglasRecibidas = Array.isArray(generales.reglasHabitosPorSintoma)
    ? generales.reglasHabitosPorSintoma
    : [];
  reglasRecibidas.forEach((valor: unknown) => {
    if (!esRegistro(valor)) return;
    const regla = {
      palabras: listaDeTextos(valor.palabras),
      habitos: listaDeTextos(valor.habitos),
    };
    if (regla.palabras.length > 0 && regla.habitos.length > 0) {
      reglasHabitos.push(regla);
    }
  });

  return {
    version: typeof datos.version === 'string' ? datos.version : null,
    sintomasGenerales: listaDeTextos(generales.sintomas),
    habitosGenerales: listaDeTextos(generales.habitos),
    reglasHabitos,
    diagnosticos,
    emocionesDelServidor,
  };
}

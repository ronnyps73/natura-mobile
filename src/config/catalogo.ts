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

// Revisa la respuesta del servidor y la deja con la forma que usa la app.
// Devuelve null si no sirve (y entonces se usan las listas de la app).
export function catalogoDesdeRespuesta(datos: any): Catalogo | null {
  if (!datos || typeof datos !== 'object' || !Array.isArray(datos.diagnosticos)) return null;
  const generales = datos.generales && typeof datos.generales === 'object' ? datos.generales : {};

  const diagnosticos: Record<string, DiagnosticoCatalogo> = {};
  let emocionesDelServidor = false;
  datos.diagnosticos.forEach((d: any) => {
    if (!d || typeof d.clave !== 'string' || !d.clave.trim()) return;
    if (Array.isArray(d.emociones)) emocionesDelServidor = true;
    diagnosticos[d.clave.trim()] = {
      sintomas: listaDeTextos(d.sintomas),
      alias: listaDeTextos(d.alias),
      habitos: listaDeTextos(d.habitos),
      emociones: listaDeTextos(d.emociones),
    };
  });
  if (Object.keys(diagnosticos).length === 0) return null;

  const reglasHabitos: ReglaCatalogo[] = (Array.isArray(generales.reglasHabitosPorSintoma)
    ? generales.reglasHabitosPorSintoma
    : [])
    .map((r: any) => ({ palabras: listaDeTextos(r && r.palabras), habitos: listaDeTextos(r && r.habitos) }))
    .filter((r: ReglaCatalogo) => r.palabras.length > 0 && r.habitos.length > 0);

  return {
    version: typeof datos.version === 'string' ? datos.version : null,
    sintomasGenerales: listaDeTextos(generales.sintomas),
    habitosGenerales: listaDeTextos(generales.habitos),
    reglasHabitos,
    diagnosticos,
    emocionesDelServidor,
  };
}

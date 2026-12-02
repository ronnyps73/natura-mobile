// src/utils/planes.ts
// Ayudas para mostrar los planes guardados ("Mi plan"): fechas, textos de la evaluación
// y los datos que necesita la pantalla del resultado para abrir un plan guardado.

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// "13 oct 2026 · 17:35" (hora del teléfono). Se arma a mano para que funcione igual
// en Android, iPhone y web.
export function formatearFecha(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()} · ${hh}:${mm}`;
}

// Opciones marcadas + lo escrito en "otro"
export function textosDeSeccion(seccion: any, campoOtro: string): string[] {
  const lista = Array.isArray(seccion?.opciones_seleccionadas)
    ? seccion.opciones_seleccionadas.filter((x: any) => typeof x === 'string' && x.trim())
    : [];
  const otro = seccion && typeof seccion[campoOtro] === 'string' ? seccion[campoOtro].trim() : '';
  return otro ? [...lista, otro] : lista;
}

const SIN_DIAGNOSTICO = ['no se', 'no sé', 'ninguno', 'ninguna', 'ninguna de las anteriores'];

export function tituloDePlan(diagnosticos: string[] = []): string {
  const reales = diagnosticos.filter((d) => !SIN_DIAGNOSTICO.includes(d.trim().toLowerCase()));
  return reales.length ? reales.join(', ') : 'Consulta general';
}

// Un plan guardado viejo o incompleto no debe romper la pantalla del resultado:
// asegura textos donde se esperan textos, listas donde se esperan listas y precios numéricos.
export function recomendacionSegura(r: any) {
  const texto = (v: any): string => (typeof v === 'string' ? v : v === null || v === undefined ? '' : String(v));
  const lista = (v: any): string[] =>
    Array.isArray(v) ? v.map(texto).filter(Boolean) : typeof v === 'string' && v.trim() ? [v] : [];
  const a = r?.alimentacion || {};
  const e = r?.ejercicios || {};
  const m = r?.remedios || {};
  const d = r?.descanso || {};
  return {
    ...r,
    alimentacion: { ...a, manana: texto(a.manana), tarde: a.tarde ? texto(a.tarde) : undefined, noche: texto(a.noche), consejos: lista(a.consejos) },
    ejercicios: { ...e, tipo: texto(e.tipo), duracion: texto(e.duracion), frecuencia: texto(e.frecuencia), descripcion: texto(e.descripcion) },
    remedios: {
      ...m,
      nombre: texto(m.nombre),
      ingredientes: lista(m.ingredientes),
      preparacion: texto(m.preparacion),
      dosis: texto(m.dosis),
      contraindicaciones: texto(m.contraindicaciones),
    },
    descanso: { ...d, horas: texto(d.horas), horario: texto(d.horario), consejos: lista(d.consejos), posicion: texto(d.posicion) },
    notas: texto(r?.notas),
    suplementosSugeridos: Array.isArray(r?.suplementosSugeridos)
      ? r.suplementosSugeridos
          .filter((s: any) => s && typeof s.nombre === 'string' && s.nombre)
          .map((s: any) => ({ ...s, precio: Number(s.precio) || 0 }))
      : [],
  };
}

// Lo que usa RecipeResultScreen (chat de dudas) a partir de un plan guardado
export function datosPreviosDesdePlan(plan: any) {
  const ev = plan?.evaluacion || {};
  return {
    diagnosticos: Array.isArray(ev.diagnostico?.opciones_seleccionadas) ? ev.diagnostico.opciones_seleccionadas : [],
    otros: ev.diagnostico?.otra_enfermedad || '',
    sintomas: Array.isArray(ev.sintomas?.opciones_seleccionadas) ? ev.sintomas.opciones_seleccionadas : [],
    otrosSintomas: ev.sintomas?.otra_enfermedad || '',
    habitos: ev.habitos || {},
    saludMental: ev.saludMental || {},
    laboratorios: ev.laboratorios || {},
  };
}

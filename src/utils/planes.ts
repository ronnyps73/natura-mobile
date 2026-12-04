// src/utils/planes.ts
// Ayudas para mostrar los planes guardados ("Mi plan"): fechas, textos de la evaluación
// y los datos que necesita la pantalla del resultado para abrir un plan guardado.
import type { Recomendacion, SuplementoSugerido } from '../types/recomendacion';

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
function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function textos(valor: unknown): string[] {
  return Array.isArray(valor)
    ? valor.filter((elemento): elemento is string =>
        typeof elemento === 'string' && elemento.trim().length > 0
      )
    : [];
}

export function textosDeSeccion(seccion: unknown, campoOtro: string): string[] {
  if (!esRegistro(seccion)) return [];
  const lista = textos(seccion.opciones_seleccionadas);
  const valorOtro = seccion[campoOtro];
  const otro = typeof valorOtro === 'string' ? valorOtro.trim() : '';
  return otro ? [...lista, otro] : lista;
}

const SIN_DIAGNOSTICO = ['no se', 'no sé', 'ninguno', 'ninguna', 'ninguna de las anteriores'];

export function tituloDePlan(diagnosticos: string[] = []): string {
  const reales = diagnosticos.filter((d) => !SIN_DIAGNOSTICO.includes(d.trim().toLowerCase()));
  return reales.length ? reales.join(', ') : 'Consulta general';
}

// Un plan guardado viejo o incompleto no debe romper la pantalla del resultado:
// asegura textos donde se esperan textos, listas donde se esperan listas y precios numéricos.
export function recomendacionSegura(valor: unknown): Recomendacion {
  const r = esRegistro(valor) ? valor : {};
  const texto = (v: unknown): string => (typeof v === 'string' ? v : v === null || v === undefined ? '' : String(v));
  const lista = (v: unknown): string[] =>
    Array.isArray(v) ? v.map(texto).filter(Boolean) : typeof v === 'string' && v.trim() ? [v] : [];
  const a = esRegistro(r.alimentacion) ? r.alimentacion : {};
  const e = esRegistro(r.ejercicios) ? r.ejercicios : {};
  const m = esRegistro(r.remedios) ? r.remedios : {};
  const d = esRegistro(r.descanso) ? r.descanso : {};
  const suplementos: SuplementoSugerido[] = Array.isArray(r.suplementosSugeridos)
    ? r.suplementosSugeridos.flatMap((item): SuplementoSugerido[] => {
      if (!esRegistro(item)) return [];
      const nombre = item.nombre;
      if (typeof nombre !== 'string' || !nombre) return [];
        const precio = Number(item.precio);
        const descripcion = typeof item.descripcion === 'string' ? item.descripcion : undefined;
      const notas = item.notas === null
        ? null
        : typeof item.notas === 'string'
          ? item.notas
          : undefined;
        const condiciones = lista(item.condiciones);
      const wooCommerceId = item.wooCommerceId === null
        ? null
        : typeof item.wooCommerceId === 'number'
          ? item.wooCommerceId
          : undefined;
        return [{
        nombre,
          precio: Number.isFinite(precio) ? precio : 0,
          descripcion,
          notas,
          condiciones,
          wooCommerceId,
        }];
      })
    : [];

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
    suplementosSugeridos: suplementos,
  };
}

// Lo que usa RecipeResultScreen (chat de dudas) a partir de un plan guardado
export function datosPreviosDesdePlan(plan: unknown) {
  const ev = esRegistro(plan) && esRegistro(plan.evaluacion) ? plan.evaluacion : {};
  const diagnostico = esRegistro(ev.diagnostico) ? ev.diagnostico : {};
  const sintomas = esRegistro(ev.sintomas) ? ev.sintomas : {};
  return {
    diagnosticos: textos(diagnostico.opciones_seleccionadas),
    otros: typeof diagnostico.otra_enfermedad === 'string' ? diagnostico.otra_enfermedad : '',
    sintomas: textos(sintomas.opciones_seleccionadas),
    otrosSintomas: typeof sintomas.otra_enfermedad === 'string' ? sintomas.otra_enfermedad : '',
    habitos: esRegistro(ev.habitos) ? ev.habitos : {},
    saludMental: esRegistro(ev.saludMental) ? ev.saludMental : {},
    laboratorios: esRegistro(ev.laboratorios) ? ev.laboratorios : {},
  };
}

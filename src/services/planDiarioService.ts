// src/services/planDiarioService.ts
// Guarda en el teléfono el plan diario del paciente (tareas marcadas y cómo se siente cada
// día). Es uno por cuenta: se guarda con el id del usuario para que otra persona que entre
// en el mismo teléfono no lo vea. No se envía al servidor.
import { diaDelPlan, etapaDelPlan, fechaLocal, registroDe, tareasDelDia } from '../utils/planDiario';
import type { Etapa, PlanDiario } from '../utils/planDiario';
import { STORAGE_KEYS } from '../storage/keys';
import { storage } from '../storage/storage';
import { reprogramarRecordatorios } from './recordatoriosService';

const PREFIJO = 'naturmd.planDiario.';

// Id de la cuenta que inició sesión en este teléfono (null si no hay sesión)
export async function claveDeUsuario(): Promise<string | null> {
  try {
    const usuario = JSON.parse((await storage.get(STORAGE_KEYS.usuario)) || 'null');
    const id = usuario?.id || usuario?.pacienteId || usuario?.email;
    return id ? String(id) : null;
  } catch {
    return null;
  }
}

// Última versión en memoria: así lo recién marcado se ve en seguida en todas las
// pantallas, aunque el teléfono todavía no haya terminado de guardarlo
let enMemoria: { clave: string; plan: PlanDiario | null } | null = null;

export async function obtenerPlanDiario(): Promise<PlanDiario | null> {
  const clave = await claveDeUsuario();
  if (!clave) return null;
  if (enMemoria && enMemoria.clave === clave) return enMemoria.plan;
  let plan: PlanDiario | null = null;
  try {
    const guardado = JSON.parse((await storage.get(PREFIJO + clave)) || 'null');
    plan = guardado && guardado.v === 1 && guardado.inicio ? (guardado as PlanDiario) : null;
  } catch {
    plan = null;
  }
  if (!enMemoria || enMemoria.clave !== clave) enMemoria = { clave, plan };
  return enMemoria.plan;
}

export async function guardarPlanDiario(plan: PlanDiario): Promise<void> {
  const clave = await claveDeUsuario();
  if (!clave) throw new Error('Inicie sesión para guardar su plan.');
  enMemoria = { clave, plan };
  await storage.set(PREFIJO + clave, JSON.stringify(plan));
}

// Al eliminar la cuenta (la clave se toma antes, porque la cuenta ya no está en el teléfono)
export async function borrarPlanDiario(clave: string | null): Promise<void> {
  if (!clave) return;
  if (enMemoria?.clave === clave) enMemoria = null;
  try {
    await storage.remove(PREFIJO + clave);
  } catch {
    // no se pudo borrar: no impide cerrar la cuenta
  }
}

// Al eliminar una evaluación de "Mi plan": si el plan diario del teléfono salió de esa
// evaluación, también se borra (guarda una copia de la recomendación) y se quitan sus
// recordatorios. Devuelve true si había uno.
export async function borrarPlanDiarioDelPlan(planId: string): Promise<boolean> {
  const plan = await obtenerPlanDiario();
  if (!plan || !planId || plan.planId !== planId) return false;
  await borrarPlanDiario(await claveDeUsuario());
  reprogramarRecordatorios(null);
  return true;
}

// Al abrir la app o volver a ella: programa los avisos que faltan del plan de la cuenta
// que está en el teléfono (sin sesión o sin plan, quita los avisos)
export function sincronizarRecordatorios(): void {
  reprogramarRecordatorios(obtenerPlanDiario);
}

export type ResumenHoy = {
  planId: string | null;
  titulo: string;
  etapa: Etapa;
  dia: number;
  dias: number;
  hechas: number;
  total: number;
};

// Lo que muestran las tarjetas "Su plan de hoy" (inicio y Mi plan). null si no hay plan vigente.
export async function resumenDeHoy(): Promise<ResumenHoy | null> {
  const plan = await obtenerPlanDiario();
  const hoy = fechaLocal();
  const etapa = etapaDelPlan(plan, hoy);
  if (!plan || etapa === 'cerrado') return null;
  const tareas = tareasDelDia(plan);
  const hechas = registroDe(plan, hoy).hechas.filter((id) => tareas.some((t) => t.id === id)).length;
  return {
    planId: plan.planId,
    titulo: plan.titulo,
    etapa,
    dia: diaDelPlan(plan, hoy),
    dias: plan.dias,
    hechas,
    total: tareas.length,
  };
}

// Texto corto de la tarjeta: "Día 4 de 14 · 2 de 5 tareas hechas"
export function textoDeResumen(r: ResumenHoy): string {
  if (r.etapa === 'por_empezar') return 'Su plan empieza mañana';
  if (r.etapa === 'por_cerrar') return `Terminó su plan de ${r.dias} días · Cuéntenos cómo le fue`;
  const tareas = r.total ? ` · ${r.hechas} de ${r.total} ${r.total === 1 ? 'tarea hecha' : 'tareas hechas'}` : '';
  return `Día ${r.dia} de ${r.dias}${tareas}`;
}

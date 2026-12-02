// src/utils/planDiario.ts
// "Plan diario": convierte una recomendación en un plan que el paciente sigue día a día
// (Día X de N, tareas de hoy, cómo se siente) y calcula qué recordatorios programar.
// No usa React Native, así se puede probar sola.

export type Animo = 'mejor' | 'igual' | 'peor';
export type ResultadoFinal = 'bien' | 'poco' | 'igual';
// por_cerrar: ya pasó el último día y el paciente todavía no contó cómo le fue
export type Etapa = 'por_empezar' | 'en_curso' | 'por_cerrar' | 'cerrado';

export type RegistroDia = { hechas: string[]; animo?: Animo };

export type PlanDiario = {
  v: 1;
  id: string;
  planId: string | null; // plan de "Mi plan" (planes_ia) del que salió
  titulo: string; // diagnósticos, ej: "Gastritis"
  fechaPlan: string; // ISO: cuándo se generó la recomendación
  creado: string; // ISO: cuándo empezó a seguirlo
  inicio: string; // AAAA-MM-DD del día 1 (fecha del teléfono)
  dias: number;
  remedio: { nombre: string; dosis: string } | null;
  horasTomas: string[]; // HH:MM, una por toma (vacío = remedio sin recordatorio)
  horaChequeo: string; // HH:MM
  recordatorios: boolean;
  registro: Record<string, RegistroDia>; // por fecha AAAA-MM-DD
  estado: 'activo' | 'terminado' | 'dejado';
  resultado?: ResultadoFinal;
  cerrado?: string; // ISO
  telefonoCitas?: string; // equipo de atención de NaturMD (viene con la recomendación)
  recomendacion: any; // copia para "Ver plan completo" sin internet
  datosPrevios: { diagnosticos: string[]; sintomas: string[] };
};

export type Tarea = {
  id: string;
  tipo: 'remedio' | 'alimentacion' | 'ejercicio' | 'descanso';
  hora?: string;
  titulo: string;
  detalle: string;
};

export type Aviso = {
  fecha: Date;
  tipo: 'toma' | 'chequeo' | 'fin';
  titulo: string;
  cuerpo: string;
};

export const OPCIONES_DIAS = [7, 14, 21, 30];
export const DIAS_POR_DEFECTO = 14;
export const MAX_TOMAS = 3;
// iOS guarda como máximo 64 avisos programados por app: se programan los próximos 60
// y el resto se agrega cada vez que se abre la app.
export const MAX_AVISOS = 60;
// Si el paciente no cuenta cómo le fue, la tarjeta de cierre se muestra 14 días más
export const DIAS_PARA_CERRAR = 14;

// ---------------- Fechas (siempre con la fecha local del teléfono) ----------------

const dos = (n: number) => String(n).padStart(2, '0');

export function fechaLocal(d: Date = new Date()): string {
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

function partes(fecha: string): [number, number, number] {
  const [a, m, d] = fecha.split('-').map(Number);
  return [a, m, d];
}

// Días entre dos fechas AAAA-MM-DD (se cuenta en UTC para no fallar con el horario de verano)
export function diasEntre(desde: string, hasta: string): number {
  const [a1, m1, d1] = partes(desde);
  const [a2, m2, d2] = partes(hasta);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86400000);
}

export function sumarDias(fecha: string, n: number): string {
  const [a, m, d] = partes(fecha);
  const x = new Date(Date.UTC(a, m - 1, d + n));
  return `${x.getUTCFullYear()}-${dos(x.getUTCMonth() + 1)}-${dos(x.getUTCDate())}`;
}

// Fecha y hora local de un día del calendario a una hora HH:MM
export function fechaConHora(fecha: string, hora: string): Date {
  const [a, m, d] = partes(fecha);
  const minutos = minutosDeHora(hora);
  return new Date(a, m - 1, d, Math.floor(minutos / 60), minutos % 60, 0, 0);
}

// ---------------- Horas ----------------

export function horaValida(h: unknown): h is string {
  return typeof h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);
}

export function minutosDeHora(h: string): number {
  const [hh, mm] = h.split(':').map(Number);
  return hh * 60 + mm;
}

export function horaDesdeMinutos(minutos: number): string {
  const m = ((Math.round(minutos) % 1440) + 1440) % 1440;
  return `${dos(Math.floor(m / 60))}:${dos(m % 60)}`;
}

export function moverHora(h: string, minutos: number): string {
  return horaDesdeMinutos(minutosDeHora(h) + minutos);
}

// "20:00" → "8:00 p. m."
export function formatearHora(h: string): string {
  if (!horaValida(h)) return h;
  const m = minutosDeHora(h);
  const hh = Math.floor(m / 60);
  const doce = hh % 12 === 0 ? 12 : hh % 12;
  return `${doce}:${dos(m % 60)} ${hh < 12 ? 'a. m.' : 'p. m.'}`;
}

const ordenarHoras = (horas: string[]) => [...horas].sort((a, b) => minutosDeHora(a) - minutosDeHora(b));

// ---------------- Leer la dosis que escribió la IA ----------------

function normalizar(texto: unknown): string {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

const NUMEROS: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4 };
const aNumero = (t: string) => (/^\d+$/.test(t) ? parseInt(t, 10) : NUMEROS[t] || 0);
const entre = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// Momentos del día que menciona la dosis, como horas: "en ayunas" 07:00, "en la mañana"
// 08:00, "al almuerzo" 13:00, "en la tarde" 17:00, "en la noche" 20:00, "antes de dormir" 21:30
function momentosDelTexto(t: string): string[] {
  const horas: string[] = [];
  if (/ayunas|manana|desayuno/.test(t)) horas.push(/ayunas/.test(t) ? '07:00' : '08:00');
  if (/mediodia|almuerzo|tarde/.test(t)) horas.push(/mediodia|almuerzo/.test(t) ? '13:00' : '17:00');
  if (/noche|dormir|acostarse|cena/.test(t)) horas.push(/dormir|acostarse/.test(t) ? '21:30' : '20:00');
  return horas;
}

// Cuántas veces al día se toma el remedio según el texto de la dosis (1 a 3)
export function contarTomas(dosis: unknown): number {
  const t = normalizar(dosis);
  let m = t.match(/(\d+|una|un|dos|tres|cuatro)\s*(?:veces|vez)\s*(?:al|por|cada|a)\s*(?:el\s*)?dia/);
  if (m && aNumero(m[1]) > 0) return entre(aNumero(m[1]), 1, MAX_TOMAS);
  m = t.match(/cada\s*(\d+)\s*(?:horas|hrs|h)\b/);
  if (m && parseInt(m[1], 10) > 0) return entre(Math.floor(24 / parseInt(m[1], 10)), 1, MAX_TOMAS);
  m = t.match(/(\d+|una|un|dos|tres)\s*(?:tazas?|vasos?|tomas?|dosis)\s*(?:al|por|cada)\s*dia/);
  if (m && aNumero(m[1]) > 0) return entre(aNumero(m[1]), 1, MAX_TOMAS);
  if (/(?:antes|despues)\s*de\s*cada\s*comida|con\s*cada\s*comida/.test(t)) return 3;
  // "en la mañana y en la noche", "después del almuerzo y la cena"...
  const momentos = momentosDelTexto(t).length;
  if (momentos >= 2) return momentos;
  return 1;
}

// Duración en días si el texto la menciona ("por 10 días", "durante 3 semanas", "por un mes")
export function duracionDelTexto(texto: unknown): number | null {
  const t = normalizar(texto);
  const m = t.match(/(?:por|durante)\s*(\d+|un|una|dos|tres|cuatro)\s*(dias|semanas?|mes(?:es)?)/);
  if (!m) return null;
  const n = aNumero(m[1]);
  if (!n) return null;
  const dias = m[2].startsWith('dia') ? n : m[2].startsWith('semana') ? n * 7 : n * 30;
  return dias >= 3 && dias <= 60 ? dias : null;
}

export function horasPorDefecto(tomas: number, dosis: unknown = ''): string[] {
  if (tomas <= 0) return [];
  // Si la dosis dice los momentos ("mañana y noche"), se usan esos
  const momentos = momentosDelTexto(normalizar(dosis));
  if (momentos.length === tomas) return momentos;
  if (tomas === 1) return ['08:00'];
  if (tomas === 2) return ['08:00', '20:00'];
  return ['08:00', '14:00', '20:00'];
}

// Lo que la IA mandó en "seguimiento" (si lo mandó y tiene sentido)
function seguimientoValido(r: any) {
  const s = r?.seguimiento;
  if (!s || typeof s !== 'object') return null;
  const dias = Number(s.duracion_dias);
  const tomas = Number(s.tomas_por_dia);
  const horas = Array.isArray(s.horarios_tomas) ? s.horarios_tomas.filter(horaValida) : [];
  return {
    dias: Number.isInteger(dias) && dias >= 3 && dias <= 60 ? dias : null,
    tomas: Number.isInteger(tomas) && tomas >= 1 && tomas <= MAX_TOMAS ? tomas : null,
    horas: horas.length ? ordenarHoras(Array.from(new Set(horas))).slice(0, MAX_TOMAS) : [],
  };
}

export type Ajustes = {
  remedio: { nombre: string; dosis: string } | null;
  horasTomas: string[];
  horaChequeo: string;
  dias: number;
  diasSugeridos: number;
  empiezaHoy: boolean;
};

// Valores iniciales de la pantalla "Empezar mi plan" a partir de la recomendación
export function sugerirAjustes(recomendacion: any, ahora: Date = new Date()): Ajustes {
  const rem = recomendacion?.remedios || {};
  const nombre = typeof rem.nombre === 'string' ? rem.nombre.trim() : '';
  const dosis = typeof rem.dosis === 'string' ? rem.dosis.trim() : '';
  const remedio = nombre ? { nombre, dosis } : null;
  const seg = seguimientoValido(recomendacion);

  let horasTomas: string[] = [];
  if (remedio) {
    const tomas = seg?.tomas || contarTomas(dosis);
    horasTomas = seg && seg.horas.length === tomas ? seg.horas : horasPorDefecto(tomas, dosis);
  }

  const diasSugeridos =
    seg?.dias || duracionDelTexto(`${dosis} ${rem.preparacion || ''} ${recomendacion?.notas || ''}`) || DIAS_POR_DEFECTO;

  return {
    remedio,
    horasTomas,
    horaChequeo: '21:00',
    dias: diasSugeridos,
    diasSugeridos,
    // Si ya es tarde, el plan empieza mañana (el paciente lo puede cambiar)
    empiezaHoy: ahora.getHours() < 18,
  };
}

export function opcionesDeDias(sugeridos: number): number[] {
  return Array.from(new Set([...OPCIONES_DIAS, sugeridos])).sort((a, b) => a - b);
}

// ---------------- Crear y actualizar el plan ----------------

function nuevoId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function crearPlanDiario(datos: {
  planId: string | null;
  titulo: string;
  fechaPlan?: string | null;
  recomendacion: any;
  datosPrevios?: { diagnosticos?: string[]; sintomas?: string[] };
  ajustes: Pick<Ajustes, 'remedio' | 'horasTomas' | 'horaChequeo' | 'dias' | 'empiezaHoy'>;
  recordatorios: boolean;
  ahora?: Date;
}): PlanDiario {
  const ahora = datos.ahora || new Date();
  const hoy = fechaLocal(ahora);
  const telefono = String(datos.recomendacion?.contacto?.telefono || '').replace(/\D/g, '');
  return {
    v: 1,
    id: nuevoId(),
    planId: datos.planId || null,
    titulo: datos.titulo || 'Consulta general',
    fechaPlan: datos.fechaPlan || ahora.toISOString(),
    creado: ahora.toISOString(),
    inicio: datos.ajustes.empiezaHoy ? hoy : sumarDias(hoy, 1),
    dias: entre(Math.round(datos.ajustes.dias) || DIAS_POR_DEFECTO, 1, 90),
    remedio: datos.ajustes.remedio,
    horasTomas: datos.ajustes.remedio ? ordenarHoras(datos.ajustes.horasTomas.filter(horaValida)).slice(0, MAX_TOMAS) : [],
    horaChequeo: horaValida(datos.ajustes.horaChequeo) ? datos.ajustes.horaChequeo : '21:00',
    recordatorios: datos.recordatorios,
    registro: {},
    estado: 'activo',
    telefonoCitas: telefono || undefined,
    recomendacion: datos.recomendacion || {},
    datosPrevios: {
      diagnosticos: Array.isArray(datos.datosPrevios?.diagnosticos) ? datos.datosPrevios!.diagnosticos! : [],
      sintomas: Array.isArray(datos.datosPrevios?.sintomas) ? datos.datosPrevios!.sintomas! : [],
    },
  };
}

// Cambios desde "Cambiar horarios" (la fecha de inicio y lo ya marcado no cambian)
export function conAjustes(
  plan: PlanDiario,
  cambios: { horasTomas: string[]; horaChequeo: string; dias: number; recordatorios: boolean }
): PlanDiario {
  return {
    ...plan,
    horasTomas: plan.remedio ? ordenarHoras(cambios.horasTomas.filter(horaValida)).slice(0, MAX_TOMAS) : [],
    horaChequeo: horaValida(cambios.horaChequeo) ? cambios.horaChequeo : plan.horaChequeo,
    dias: entre(Math.round(cambios.dias) || plan.dias, 1, 90),
    recordatorios: cambios.recordatorios,
  };
}

// El mismo plan otra vez, desde hoy y sin registros (al terminar "un poco mejor")
export function repetirPlan(plan: PlanDiario, ahora: Date = new Date()): PlanDiario {
  return {
    ...plan,
    id: nuevoId(),
    creado: ahora.toISOString(),
    inicio: fechaLocal(ahora),
    registro: {},
    estado: 'activo',
    resultado: undefined,
    cerrado: undefined,
  };
}

export function diaDelPlan(plan: PlanDiario, hoy: string = fechaLocal()): number {
  return diasEntre(plan.inicio, hoy) + 1;
}

export function etapaDelPlan(plan: PlanDiario | null, hoy: string = fechaLocal()): Etapa {
  if (!plan || plan.estado !== 'activo') return 'cerrado';
  const dia = diaDelPlan(plan, hoy);
  if (dia < 1) return 'por_empezar';
  if (dia <= plan.dias) return 'en_curso';
  if (dia <= plan.dias + DIAS_PARA_CERRAR) return 'por_cerrar';
  return 'cerrado';
}

export function estaVigente(plan: PlanDiario | null, hoy: string = fechaLocal()): plan is PlanDiario {
  return etapaDelPlan(plan, hoy) !== 'cerrado';
}

const capitalizar = (t: string) => (t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : t);
const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export function tareasDelDia(plan: PlanDiario): Tarea[] {
  const r = plan.recomendacion || {};
  const tareas: Tarea[] = [];

  if (plan.remedio) {
    if (plan.horasTomas.length) {
      plan.horasTomas.forEach((hora, i) =>
        tareas.push({ id: `toma-${i}`, tipo: 'remedio', hora, titulo: plan.remedio!.nombre, detalle: plan.remedio!.dosis })
      );
    } else {
      tareas.push({ id: 'remedio', tipo: 'remedio', titulo: plan.remedio.nombre, detalle: plan.remedio.dosis });
    }
  }

  const a = r.alimentacion || {};
  const consejos: string[] = Array.isArray(a.consejos) ? a.consejos.map(texto).filter(Boolean) : [];
  if (texto(a.manana) || texto(a.noche) || consejos.length) {
    const corto = consejos.find((c) => c.length <= 90);
    tareas.push({
      id: 'alimentacion',
      tipo: 'alimentacion',
      titulo: 'Alimentación del plan',
      detalle: corto || 'Desayuno, almuerzo y cena como indica su plan',
    });
  }

  const e = r.ejercicios || {};
  if (texto(e.tipo) || texto(e.descripcion)) {
    tareas.push({
      id: 'ejercicio',
      tipo: 'ejercicio',
      titulo: 'Ejercicio',
      detalle: [capitalizar(texto(e.tipo)), texto(e.duracion), texto(e.frecuencia)].filter(Boolean).join(' · ') || texto(e.descripcion),
    });
  }

  const d = r.descanso || {};
  if (texto(d.horas) || texto(d.horario)) {
    tareas.push({
      id: 'descanso',
      tipo: 'descanso',
      titulo: 'Descanso',
      detalle: [texto(d.horas), texto(d.horario)].filter(Boolean).join(' · '),
    });
  }

  return tareas;
}

export function registroDe(plan: PlanDiario, fecha: string): RegistroDia {
  const r = plan.registro[fecha];
  return { hechas: Array.isArray(r?.hechas) ? r!.hechas : [], animo: r?.animo };
}

export function conTareaMarcada(plan: PlanDiario, fecha: string, tareaId: string, hecha: boolean): PlanDiario {
  const r = registroDe(plan, fecha);
  const hechas = hecha ? Array.from(new Set([...r.hechas, tareaId])) : r.hechas.filter((id) => id !== tareaId);
  return { ...plan, registro: { ...plan.registro, [fecha]: { ...r, hechas } } };
}

export function conAnimo(plan: PlanDiario, fecha: string, animo: Animo): PlanDiario {
  const r = registroDe(plan, fecha);
  return { ...plan, registro: { ...plan.registro, [fecha]: { ...r, animo } } };
}

export function cerrarPlan(plan: PlanDiario, estado: 'terminado' | 'dejado', resultado?: ResultadoFinal): PlanDiario {
  return { ...plan, estado, resultado, cerrado: new Date().toISOString() };
}

// Cuándo sugerir agendar una cita: se siente peor, o sigue igual desde la mitad del plan
export function motivoDeCita(plan: PlanDiario, hoy: string = fechaLocal()): 'peor' | 'sin_mejoria' | null {
  const animo = registroDe(plan, hoy).animo;
  if (animo === 'peor') return 'peor';
  if (animo === 'igual' && diaDelPlan(plan, hoy) >= Math.ceil(plan.dias / 2)) return 'sin_mejoria';
  return null;
}

const esToma = (id: string) => id === 'remedio' || id.startsWith('toma-');

export function resumenDelPlan(plan: PlanDiario, hoy: string = fechaLocal()) {
  const transcurridos = entre(diaDelPlan(plan, hoy), 0, plan.dias);
  const tomasPorDia = plan.remedio ? Math.max(plan.horasTomas.length, 1) : 0;
  let diasConRegistro = 0;
  let tomasHechas = 0;
  const animos = { mejor: 0, igual: 0, peor: 0 };
  const dias: { fecha: string; registrado: boolean; animo?: Animo }[] = [];
  for (let i = 0; i < plan.dias; i++) {
    const fecha = sumarDias(plan.inicio, i);
    const r = registroDe(plan, fecha);
    const registrado = r.hechas.length > 0 || !!r.animo;
    dias.push({ fecha, registrado, animo: r.animo });
    if (i >= transcurridos) continue;
    if (registrado) diasConRegistro++;
    tomasHechas += r.hechas.filter(esToma).length;
    if (r.animo) animos[r.animo]++;
  }
  return { transcurridos, diasConRegistro, tomasHechas, tomasTotales: transcurridos * tomasPorDia, animos, dias };
}

// ---------------- Recordatorios ----------------

const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// "hoy a las 8:00 p. m.", "mañana a la 1:00 p. m." o "el jueves a las 8:00 a. m."
export function cuandoEs(fecha: Date, ahora: Date = new Date()): string {
  const hora = formatearHora(horaDesdeMinutos(fecha.getHours() * 60 + fecha.getMinutes()));
  const a = hora.startsWith('1:') ? 'a la' : 'a las';
  const dif = diasEntre(fechaLocal(ahora), fechaLocal(fecha));
  if (dif === 0) return `hoy ${a} ${hora}`;
  if (dif === 1) return `mañana ${a} ${hora}`;
  return `el ${DIAS_SEMANA[fecha.getDay()]} ${a} ${hora}`;
}

// Último día en que el paciente registró algo (o el día en que empezó a seguir el plan)
function ultimaActividad(plan: PlanDiario): string {
  let ultima = fechaLocal(new Date(plan.creado));
  for (const [fecha, r] of Object.entries(plan.registro)) {
    if ((r?.hechas?.length || r?.animo) && fecha > ultima) ultima = fecha;
  }
  return ultima;
}

// Avisos que faltan desde "ahora": las tomas pendientes y el chequeo de cada día (máximo
// 4 al día) y un aviso al día siguiente del último. Lo ya marcado no se vuelve a avisar.
export function avisosPendientes(plan: PlanDiario | null, ahora: Date = new Date(), max: number = MAX_AVISOS): Aviso[] {
  if (!plan || !plan.recordatorios || plan.estado !== 'activo') return [];
  const limite = ahora.getTime() + 30 * 1000;
  const hoy = fechaLocal(ahora);
  const mitad = Math.ceil(plan.dias / 2);
  const actividad = ultimaActividad(plan);
  const avisos: Aviso[] = [];

  for (let dia = Math.max(1, diaDelPlan(plan, hoy)); dia <= plan.dias; dia++) {
    const fecha = sumarDias(plan.inicio, dia - 1);
    const r = registroDe(plan, fecha);

    plan.horasTomas.forEach((hora, i) => {
      const cuando = fechaConHora(fecha, hora);
      if (r.hechas.includes(`toma-${i}`) || cuando.getTime() <= limite) return;
      avisos.push({
        fecha: cuando,
        tipo: 'toma',
        titulo: 'Hora de su infusión 🌿',
        cuerpo: `${plan.remedio?.nombre || 'Su infusión'} · Día ${dia} de ${plan.dias}`,
      });
    });

    const cuando = fechaConHora(fecha, plan.horaChequeo);
    if (!r.animo && cuando.getTime() > limite) {
      let titulo = '¿Cómo se sintió hoy?';
      let cuerpo = `Día ${dia} de ${plan.dias}. Cuéntenos en 10 segundos.`;
      if (dia === plan.dias) {
        titulo = 'Último día de su plan';
        cuerpo = '¿Cómo se sintió hoy? Mañana verá su resumen.';
      } else if (dia === mitad && plan.dias >= 6) {
        titulo = 'Va a la mitad de su plan';
        cuerpo = '¿Nota mejoría? Cuéntenos cómo se siente hoy.';
      } else if (diasEntre(actividad, fecha) >= 2) {
        titulo = '¿Cómo sigue?';
        cuerpo = `Su plan le espera: día ${dia} de ${plan.dias}.`;
      }
      avisos.push({ fecha: cuando, tipo: 'chequeo', titulo, cuerpo });
    }
  }

  const fin = fechaConHora(sumarDias(plan.inicio, plan.dias), '10:00');
  if (fin.getTime() > limite) {
    avisos.push({
      fecha: fin,
      tipo: 'fin',
      titulo: `Terminó su plan de ${plan.dias} días`,
      cuerpo: '¿Cómo le fue? Vea su resumen y cuéntenos.',
    });
  }

  return avisos.sort((a, b) => a.fecha.getTime() - b.fecha.getTime()).slice(0, max);
}

// El próximo aviso que va a llegar (null si no hay ninguno)
export function proximoAviso(plan: PlanDiario | null, ahora: Date = new Date()): Aviso | null {
  return avisosPendientes(plan, ahora, 1)[0] || null;
}

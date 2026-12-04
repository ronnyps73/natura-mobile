export type SuplementoSugerido = {
  nombre: string;
  precio: number;
  descripcion?: string;
  notas?: string | null;
  condiciones?: string[];
  wooCommerceId?: number | null;
};

export type Recomendacion = {
  alimentacion: {
    manana: string;
    tarde?: string;
    noche: string;
    consejos: string[];
  };
  ejercicios: {
    tipo: string;
    duracion: string;
    frecuencia: string;
    descripcion: string;
  };
  remedios: {
    nombre: string;
    ingredientes: string[];
    preparacion: string;
    dosis: string;
    contraindicaciones: string;
  };
  descanso: {
    horas: string;
    horario: string;
    consejos: string[];
    posicion: string;
  };
  notas: string;
  suplementosSugeridos?: SuplementoSugerido[];
};

export type SolicitudRecomendacion = {
  pacienteId: string | number | null;
  diagnostico: string[];
  otrosDiagnosticos: string;
  sintomas: string[];
  otrosSintomas: string;
  habitos: Record<string, unknown>;
  saludMental: Record<string, unknown>;
  laboratorios: Record<string, unknown>;
  tieneLaboratorios: boolean;
  edad: string | number | null;
  genero: string | null;
  peso: string | number | null;
  altura: string | number | null;
  alergias: string | null;
  medicamentos: string | null;
};

export type ContextoDuda = {
  diagnostico?: string[];
  sintomas?: string[];
  recomendacion?: Recomendacion | null;
};

export type ResumenPlan = {
  id: string;
  fecha: string;
  diagnosticos: string[];
  sintomas: number;
  habitos: number;
  remedio: string | null;
  ejercicio: string | null;
};

export type SeccionEvaluacionPlan = {
  opciones_seleccionadas?: string[];
  otra_enfermedad?: string;
};

export type PlanGuardado = {
  id?: string;
  fecha?: string | null;
  recomendacion?: Recomendacion;
  evaluacion?: {
    diagnostico?: SeccionEvaluacionPlan;
    sintomas?: SeccionEvaluacionPlan;
    habitos?: Record<string, unknown>;
    saludMental?: Record<string, unknown>;
    laboratorios?: Record<string, unknown>;
  };
};

// src/config/sintomasPorDiagnostico.ts
// Síntomas que se muestran en "¿QUÉ SÍNTOMAS TIENES?" según el diagnóstico que el
// paciente eligió en la pantalla anterior (pedido de NaturMD: si elige
// "Diabetes", que vea síntomas de diabetes y no una lista general).
//
// Hay dos grupos:
//   1) SINTOMAS_POR_DIAGNOSTICO: los 20 diagnósticos de la lista (botones).
//   2) SINTOMAS_OTROS_DIAGNOSTICOS: diagnósticos que no están en la lista, pero que
//      se reconocen cuando el paciente los escribe en "¿Tiene otro? Escríbalo aquí".
// Si lo escrito no coincide con ninguno, se muestra la lista general de siempre.
//
// Cómo editar:
// - En el grupo 1, la clave debe ser IGUAL al texto del botón en SelectDiagnosisScreen
//   (ej: 'Presión Alta', 'Artritis / Artrosis').
// - Si un síntoma ya existe en otra lista, usar exactamente el mismo texto para que
//   no aparezca repetido en pantalla.
// - "alias": palabras con las que se reconoce el diagnóstico en lo que escribe el
//   paciente (en minúsculas y sin tildes; se buscan como palabras completas).
//   Si un alias más largo contiene a otro (ej: 'cancer de pulmon' contiene 'cancer' y
//   'pulmon'), se muestra solo el diagnóstico más específico.
// - Cada diagnóstico indica de dónde salió su lista:
//     "NaturMD" = clases y protocolos propios (scripts/protocolos.json del backend)
//     "MedlinePlus"  = biblioteca médica de los Institutos Nacionales de Salud (NIH) de
//                      EE. UU., en español: https://medlineplus.gov/spanish/
//
// Estas listas viven ahora también en el backend (tabla catalogo_diagnosticos) y el
// el equipo de NaturMD las edita en /admin/catalogo.html. La app usa las del servidor cuando las tiene
// (ver src/services/catalogoService.ts) y estas de aquí solo si no hay conexión.

import type { Catalogo } from './catalogo';

export type GrupoSintomas = {
  sintomas: string[];
  alias?: string[];
};

export type SeccionSintomas = {
  diagnostico: string;
  sintomas: string[];
};

// Lista general de siempre: se muestra completa cuando no hay diagnóstico, y como
// "Ver otros síntomas" (sin repetidos) cuando sí lo hay.
export const SINTOMAS_GENERALES: string[] = [
  'Cansancio Extremo', 'Dolor Articular',
  'Dolor de Espalda', 'Mareos / Vértigo',
  'Dolor de Cabeza', 'Visión Borrosa',
  'Acidez Estomacal', 'Estreñimiento',
  'Palpitaciones', 'Calambres',
  'Zumbido en Oídos', 'Falta de Aire',
  'Boca Seca', 'Hinchazón de Pies',
  'Insomnio', 'Sofocos / Calores',
  'Náuseas', 'Dificultad al Orinar',
  'Pérdida de Memoria', 'Temblores',
];

// =====================================================================
// 1) DIAGNÓSTICOS DE LA LISTA (los 20 botones de "INDIQUE SU DIAGNÓSTICO")
// =====================================================================
export const SINTOMAS_POR_DIAGNOSTICO: Record<string, GrupoSintomas> = {
  // Fuente: NaturMD — Q&A Diabetes (25/06/2026), Clase 2 (28/04/2026) y Clase 7 Neuropatía
  'Diabetes': {
    sintomas: [
      'Sed Excesiva',
      'Orinar con Frecuencia',
      'Hambre Constante',
      'Cansancio Extremo',
      'Visión Borrosa',
      'Heridas que Tardan en Sanar',
      'Hormigueo o Ardor en Pies y Manos',
      'Boca Seca',
      'Pérdida de Peso sin Razón',
      'Infecciones Frecuentes',
    ],
    alias: ['diabetes', 'diabetico', 'diabetica', 'azucar alta', 'glucosa alta', 'prediabetes', 'pre diabetes', 'resistencia a la insulina'],
  },

  // Fuente: NaturMD — Clase 9 Presión Alta (15/06/2026) + lista médica general
  'Presión Alta': {
    sintomas: [
      'Dolor de Cabeza',
      'Mareos / Vértigo',
      'Visión Borrosa',
      'Zumbido en Oídos',
      'Palpitaciones',
      'Enrojecimiento de la Cara',
      'Manos Hinchadas',
      'Dolor en la Nuca',
      'Sangrado de Nariz',
      'Dolor o Presión en el Pecho',
    ],
    alias: ['presion alta', 'hipertension', 'hipertenso', 'hipertensa', 'presion arterial alta', 'tension alta'],
  },

  // Fuente: MedlinePlus (colesterol: casi nunca da síntomas; enfermedad arterial periférica;
  // angina) + Diccionario Clínica Universidad de Navarra (xantelasma) + NaturMD Clase 18
  'Colesterol Alto': {
    sintomas: [
      'Dolor en las Piernas al Caminar',
      'Pies Fríos o Pálidos',
      'Heridas que Tardan en Sanar',
      'Bolitas Amarillas en los Párpados',
      'Dolor o Presión en el Pecho',
    ],
    alias: ['colesterol', 'colesterol alto', 'hipercolesterolemia', 'trigliceridos', 'dislipidemia'],
  },

  // Fuente: NaturMD — Clase 8 Artritis (11/06/2026)
  'Artritis / Artrosis': {
    sintomas: [
      'Dolor Articular',
      'Rigidez al Despertar',
      'Articulaciones Hinchadas',
      'Dificultad para Moverse',
      'Dolor de Rodillas o Cadera',
      'Dolor en Manos y Dedos',
      'Dolor que Empeora con el Frío',
      'Articulaciones Deformadas',
    ],
    alias: ['artritis', 'artrosis', 'osteoartritis', 'osteoartrosis', 'reumatismo', 'reumatoide'],
  },

  // Fuente: MedlinePlus — Osteoporosis (no da síntomas al inicio; fracturas, dolor de
  // espalda, pérdida de estatura, postura encorvada)
  'Osteoporosis': {
    sintomas: [
      'Dolor de Espalda',
      'Dolor de Huesos',
      'Pérdida de Estatura',
      'Espalda Encorvada',
      'Fracturas con Golpes Leves',
    ],
    alias: ['osteoporosis', 'osteopenia'],
  },

  // Fuente: NaturMD — Clase 21 Tiroides (08/09/2026), Clase 3 (05/05/2026) y Clase 11 Cansancio
  'Hipotiroidismo': {
    sintomas: [
      'Cansancio Extremo',
      'Aumento de Peso',
      'Sensación de Frío Constante',
      'Piel Seca',
      'Caída de Cabello',
      'Estreñimiento',
      'Retención de Líquidos',
      'Lentitud al Pensar o Moverse',
    ],
    alias: ['hipotiroidismo', 'tiroides lenta', 'hashimoto'],
  },

  // Fuente: MedlinePlus — Gastritis y Úlcera péptica (incluye señales de sangrado)
  'Gastritis / Úlcera': {
    sintomas: [
      'Ardor en el Estómago',
      'Dolor en la Boca del Estómago',
      'Dolor Entre Comidas o de Noche',
      'Acidez Estomacal',
      'Náuseas',
      'Falta de Apetito',
      'Llenura Rápida al Comer',
      'Heces Negras o con Sangre',
      'Vómitos con Sangre',
    ],
    alias: ['gastritis', 'ulcera', 'ulceras', 'helicobacter', 'pylori', 'reflujo', 'hernia hiatal', 'acidez'],
  },

  // Fuente: MedlinePlus — Agrandamiento de la próstata (HPB)
  'Problemas de Próstata': {
    sintomas: [
      'Orinar Mucho de Noche',
      'Ganas Urgentes de Orinar',
      'Dificultad al Orinar',
      'Chorro Débil o Entrecortado',
      'Goteo al Terminar de Orinar',
      'Sensación de No Vaciar la Vejiga',
      'Escapes de Orina',
      'Dolor al Orinar o Eyacular',
      'Orina con Color u Olor Extraño',
      'Sangre en la Orina',
    ],
    alias: ['prostata', 'prostatitis', 'hiperplasia prostatica'],
  },

  // Fuente: MedlinePlus — Menopausia
  'Menopausia': {
    sintomas: [
      'Sofocos / Calores',
      'Sudores Nocturnos',
      'Menstruación Irregular',
      'Insomnio',
      'Cambios de Humor o Irritabilidad',
      'Ansiedad o Nerviosismo',
      'Sequedad Vaginal',
      'Escapes de Orina',
      'Infección Urinaria Frecuente',
      'Aumento de Peso',
    ],
    alias: ['menopausia', 'climaterio', 'perimenopausia', 'premenopausia'],
  },

  // Fuente: NaturMD — Clase 11 Cansancio (insuficiencia cardíaca) + lista médica general
  'Cardiopatía': {
    sintomas: [
      'Falta de Aire',
      'Dolor o Presión en el Pecho',
      'Palpitaciones',
      'Hinchazón de Pies',
      'Cansancio con Poco Esfuerzo',
      'Ahogo al Acostarse',
      'Mareos / Vértigo',
      'Labios o Uñas Morados',
    ],
    alias: ['cardiopatia', 'corazon', 'cardiaco', 'cardiaca', 'insuficiencia cardiaca', 'arritmia', 'soplo', 'infarto', 'ataque al corazon', 'ataque cardiaco'],
  },

  // Fuente: MedlinePlus — Asma (síntomas y desencadenantes)
  'Asma': {
    sintomas: [
      'Falta de Aire',
      'Silbido en el Pecho',
      'Opresión en el Pecho',
      'Tos de Noche o en la Mañana',
      'Ahogo al Hacer Ejercicio',
      'Ahogo con Polvo, Humo o Frío',
      'Empeora con Resfríos o Gripe',
    ],
    alias: ['asma', 'asmatico', 'asmatica'],
  },

  // Fuente: MedlinePlus — EPOC (enfermedad pulmonar obstructiva crónica)
  'EPOC (Pulmones)': {
    sintomas: [
      'Falta de Aire',
      'Ahogo al Hacer Ejercicio',
      'Tos con Flema',
      'Tos Todos los Días',
      'Silbido en el Pecho',
      'Opresión en el Pecho',
      'Cansancio Extremo',
      'Resfríos o Bronquitis Frecuentes',
      'Hinchazón de Pies',
      'Pérdida de Peso sin Razón',
    ],
    alias: ['epoc', 'enfisema', 'bronquitis cronica', 'pulmon', 'pulmones'],
  },

  // Fuente: MedlinePlus — Migraña (dolor, aura y agotamiento después de la crisis)
  'Migraña Crónica': {
    sintomas: [
      'Dolor en un Lado de la Cabeza',
      'Dolor que Palpita',
      'Molestia con Luz, Ruido u Olores',
      'Náuseas',
      'Luces o Destellos Antes del Dolor',
      'Dolor que Empeora al Moverse',
      'Agotamiento Después de la Crisis',
    ],
    alias: ['migrana', 'migranas', 'jaqueca', 'cefalea'],
  },

  // Fuente: NaturMD — Clase 12 Daño Renal (07/07/2026) + lista médica general
  'Insuficiencia Renal': {
    sintomas: [
      'Hinchazón de Pies',
      'Cara o Párpados Hinchados',
      'Orina con Espuma',
      'Orinar Poco',
      'Cansancio Extremo',
      'Picazón en la Piel',
      'Calambres',
      'Falta de Apetito',
    ],
    alias: ['insuficiencia renal', 'renal', 'rinon', 'rinones', 'nefropatia', 'dialisis', 'dano renal', 'enfermedad renal'],
  },

  // Fuente: MedlinePlus — Glaucoma y Cataratas
  'Glaucoma / Cataratas': {
    sintomas: [
      'Visión Borrosa',
      'Pérdida de Visión de los Lados',
      'Colores Desteñidos',
      'Molestia con Luces Fuertes',
      'Halos Alrededor de las Luces',
      'Mala Visión de Noche',
      'Visión Doble',
      'Dificultad para Leer',
      'Cambio Frecuente de Lentes',
      'Dolor o Enrojecimiento del Ojo',
    ],
    alias: ['glaucoma', 'catarata', 'cataratas'],
  },

  // Fuente: MedlinePlus — Insomnio (síntomas de noche y de día)
  'Insomnio Crónico': {
    sintomas: [
      'Dificultad para Dormirse',
      'Despertar Varias Veces de Noche',
      'Despertar Muy Temprano',
      'Sueño que No Descansa',
      'Somnolencia Durante el Día',
      'Cansancio Extremo',
      'Irritabilidad o Mal Humor',
      'Falta de Concentración',
      'Pérdida de Memoria',
    ],
    alias: ['insomnio', 'no puedo dormir', 'no duermo', 'problemas para dormir', 'problemas de sueno', 'trastorno del sueno'],
  },

  // Fuente: MedlinePlus — Ansiedad y Depresión
  'Ansiedad / Depresión': {
    sintomas: [
      'Nervios o Preocupación Constante',
      'Miedo o Inquietud',
      'Palpitaciones',
      'Tristeza o Sensación de Vacío',
      'Pérdida de Interés en las Cosas',
      'Culpa o Desesperanza',
      'Dormir Mucho o Muy Poco',
      'Cansancio Extremo',
      'Cambios en el Apetito',
      'Irritabilidad o Mal Humor',
      'Falta de Concentración',
      'Aislarse de los Demás',
    ],
    alias: ['ansiedad', 'depresion', 'deprimido', 'deprimida', 'estres', 'panico', 'angustia'],
  },

  // Fuente: MedlinePlus — Obesidad (no tiene síntomas propios; problemas que causa en
  // articulaciones, corazón y sueño) + lista médica general
  'Obesidad': {
    sintomas: [
      'Dificultad para Bajar de Peso',
      'Ansiedad por Comer',
      'Cansancio Extremo',
      'Ahogo al Hacer Ejercicio',
      'Ronquidos Fuertes',
      'Dolor de Rodillas o Cadera',
      'Dolor de Espalda',
      'Hinchazón de Pies',
      'Sudoración Excesiva',
    ],
    alias: ['obesidad', 'sobrepeso', 'obeso', 'obesa'],
  },

  // Fuente: NaturMD — Clase 8 Artritis (gota) + lista médica general
  'Ácido Úrico / Gota': {
    sintomas: [
      'Dolor en el Dedo Gordo del Pie',
      'Articulación Roja y Caliente',
      'Articulaciones Hinchadas',
      'Dolor Articular',
      'Dolor que Aparece de Noche',
      'Bolitas Duras en Articulaciones',
      'Piedras en los Riñones',
      'Dificultad para Caminar',
    ],
    alias: ['acido urico', 'gota', 'hiperuricemia'],
  },

  // Fuente: NaturMD — Clase 5 Hígado Graso (19/05/2026)
  'Hígado Graso': {
    sintomas: [
      'Cansancio Extremo',
      'Pesadez después de Comer',
      'Digestión Lenta',
      'Gases o Hinchazón Abdominal',
      'Dolor en el Costado Derecho',
      'Picazón en la Piel',
      'Mal Aliento',
    ],
    alias: ['higado graso', 'esteatosis', 'higado'],
  },
};

// =====================================================================
// 2) OTROS DIAGNÓSTICOS (se reconocen en "¿Tiene otro? Escríbalo aquí")
// =====================================================================
export const SINTOMAS_OTROS_DIAGNOSTICOS: Record<string, GrupoSintomas> = {
  // Fuente: NaturMD — Clase 21 Tiroides y Clase 3 + MedlinePlus — Hipertiroidismo
  'Hipertiroidismo': {
    sintomas: [
      'Palpitaciones',
      'Pérdida de Peso sin Razón',
      'Nerviosismo o Irritabilidad',
      'Temblores',
      'Sudoración Excesiva',
      'Sensación de Calor Constante',
      'Insomnio',
      'Diarrea Frecuente',
      'Cuello Hinchado',
      'Ojos Saltones',
    ],
    alias: ['hipertiroidismo', 'tiroides acelerada', 'enfermedad de graves', 'basedow', 'tirotoxicosis'],
  },

  // Fuente: NaturMD — Clase 9 (presión baja) + MedlinePlus — Presión arterial baja
  'Presión Baja': {
    sintomas: [
      'Mareos al Ponerse de Pie',
      'Desmayos',
      'Cansancio Extremo',
      'Debilidad o Falta de Fuerza',
      'Somnolencia Durante el Día',
      'Visión Borrosa',
    ],
    alias: ['presion baja', 'hipotension', 'presion arterial baja', 'tension baja'],
  },

  // Fuente: NaturMD — Clase 17 Colitis (11/08/2026) + MedlinePlus — Síndrome del intestino irritable
  'Colitis / Colon Irritable': {
    sintomas: [
      'Cólicos Abdominales',
      'Gases o Hinchazón Abdominal',
      'Diarrea Frecuente',
      'Estreñimiento',
      'Alterna Diarrea y Estreñimiento',
      'Urgencia para Ir al Baño',
      'Sangre en las Heces',
    ],
    alias: ['colitis', 'colon irritable', 'intestino irritable', 'sindrome de intestino irritable', 'sindrome del intestino irritable', 'colon inflamado', 'colitis ulcerosa', 'crohn'],
  },

  // Fuente: NaturMD — Clase 7 Neuropatía (02/06/2026) + MedlinePlus — Trastornos de los nervios periféricos
  'Neuropatía': {
    sintomas: [
      'Hormigueo o Ardor en Pies y Manos',
      'Entumecimiento en Pies o Manos',
      'Dolor con un Toque Leve',
      'Poca Sensibilidad en los Pies',
      'Piernas o Brazos Débiles',
      'Calambres',
      'Problemas de Equilibrio',
      'Mareos / Vértigo',
    ],
    alias: ['neuropatia', 'neuropatias', 'neuropatia periferica', 'polineuropatia', 'tunel carpiano'],
  },

  // Fuente: NaturMD — Clase 15 Várices (28/07/2026) + MedlinePlus — Várices
  'Várices / Mala Circulación': {
    sintomas: [
      'Venas Abultadas en las Piernas',
      'Arañitas Vasculares',
      'Piernas Pesadas',
      'Dolor de Piernas al Final del Día',
      'Calambres Nocturnos',
      'Picazón o Ardor en las Piernas',
      'Hinchazón de Pies',
      'Heridas que Tardan en Sanar',
    ],
    alias: ['varices', 'varice', 'venas varicosas', 'aranitas', 'aranitas vasculares', 'insuficiencia venosa', 'mala circulacion', 'problemas de circulacion', 'circulacion'],
  },

  // Fuente: NaturMD — Clase 20 Ovario Poliquístico (01/09/2026) + MedlinePlus — Síndrome de ovario poliquístico
  'Ovario Poliquístico': {
    sintomas: [
      'Menstruación Irregular',
      'Exceso de Vello',
      'Acné Persistente',
      'Caída de Cabello',
      'Aumento de Peso',
      'Dificultad para Bajar de Peso',
      'Piel Grasa',
      'Manchas Oscuras en Cuello o Axilas',
      'Dificultad para Embarazarse',
    ],
    alias: ['ovario poliquistico', 'ovarios poliquisticos', 'sindrome de ovario poliquistico', 'sindrome de ovarios poliquisticos', 'sop'],
  },

  // Fuente: NaturMD — Clase 6 Retención de Líquidos (26/05/2026)
  'Retención de Líquidos': {
    sintomas: [
      'Hinchazón de Pies',
      'Cara o Párpados Hinchados',
      'Manos Hinchadas',
      'Pesadez e Hinchazón al Despertar',
      'Aturdimiento',
      'Aumento de Peso',
      'Hinchazón con la Menstruación',
      'Orinar Poco',
    ],
    alias: ['retencion de liquidos', 'retencion de liquido', 'retencion de agua', 'edema', 'edemas'],
  },

  // Fuente: NaturMD — Clase 10 Estreñimiento (23/06/2026) + MedlinePlus — Estreñimiento
  'Estreñimiento Crónico': {
    sintomas: [
      'No Evacuar Todos los Días',
      'Heces Duras o Secas',
      'Mucho Esfuerzo al Evacuar',
      'Evacuación Incompleta',
      'Dolor al Evacuar',
      'Gases o Hinchazón Abdominal',
      'Hemorroides',
    ],
    alias: ['estrenimiento', 'estrenimiento cronico', 'estrenido', 'estrenida', 'constipacion'],
  },

  // Fuente: NaturMD — Clase 13 Cáncer (14/07/2026): síntomas generales
  'Cáncer': {
    sintomas: [
      'Pérdida de Peso sin Razón',
      'Cansancio Extremo',
      'Dolor Persistente',
      'Bultos o Bolitas Nuevas',
      'Sangrados Inusuales',
      'Falta de Apetito',
    ],
    alias: ['cancer', 'tumor', 'tumores', 'leucemia', 'linfoma', 'quimioterapia', 'radioterapia', 'metastasis', 'oncologico'],
  },

  // Fuente: NaturMD — Clase 11 Cansancio (30/06/2026) + MedlinePlus — Síndrome de fatiga crónica
  'Fatiga Crónica': {
    sintomas: [
      'Cansancio Extremo',
      'Agotamiento Después de Esforzarse',
      'Sueño que No Descansa',
      'Falta de Concentración',
      'Pérdida de Memoria',
      'Mareos al Ponerse de Pie',
      'Dolores Musculares',
      'Dolor de Cabeza',
    ],
    alias: ['fatiga cronica', 'cansancio cronico', 'sindrome de fatiga cronica', 'agotamiento cronico', 'encefalomielitis'],
  },

  // Fuente: MedlinePlus — Hernia de disco (lumbar y cervical)
  'Hernia de Disco / Ciática': {
    sintomas: [
      'Dolor de Espalda',
      'Dolor que Baja por la Pierna',
      'Dolor que Baja por el Brazo',
      'Dolor al Mover el Cuello',
      'Pierna o Pie Adormecido',
      'Piernas o Brazos Débiles',
      'Dolor al Toser o Estornudar',
      'Dolor al Estar Sentado o de Pie',
      'No Poder Controlar Orina o Heces',
    ],
    alias: ['hernia de disco', 'hernias de disco', 'hernia discal', 'hernias discales', 'disco herniado', 'ciatica', 'nervio ciatico', 'lumbalgia', 'lumbago'],
  },

  // Fuente: MedlinePlus — Fibromialgia
  'Fibromialgia': {
    sintomas: [
      'Dolor en Todo el Cuerpo',
      'Rigidez al Despertar',
      'Cansancio Extremo',
      'Sueño que No Descansa',
      'Falta de Concentración',
      'Pérdida de Memoria',
      'Hormigueo en Brazos y Piernas',
      'Sensibilidad a Luz, Ruido o Frío',
    ],
    alias: ['fibromialgia'],
  },

  // Fuente: MedlinePlus — Anemia
  'Anemia': {
    sintomas: [
      'Cansancio Extremo',
      'Debilidad o Falta de Fuerza',
      'Piel Pálida',
      'Sensación de Frío Constante',
      'Mareos / Vértigo',
      'Falta de Aire',
      'Dolor de Cabeza',
      'Palpitaciones',
      'Irritabilidad o Mal Humor',
    ],
    alias: ['anemia', 'anemico', 'anemica', 'hierro bajo', 'falta de hierro', 'hemoglobina baja'],
  },

  // Fuente: MedlinePlus — Rinitis alérgica
  'Alergias / Rinitis': {
    sintomas: [
      'Estornudos Frecuentes',
      'Nariz Tapada o Moqueo',
      'Picazón en Ojos, Nariz o Garganta',
      'Ojos Llorosos o Rojos',
      'Tos o Flema en la Garganta',
      'Ojeras',
    ],
    alias: ['alergia', 'alergias', 'alergico', 'alergica', 'rinitis', 'rinitis alergica', 'sinusitis', 'fiebre del heno'],
  },

  // Fuente: MedlinePlus — Hemorroides
  'Hemorroides': {
    sintomas: [
      'Sangre Roja al Evacuar',
      'Picazón Anal',
      'Dolor Anal al Sentarse',
      'Bulto Cerca del Ano',
      'Bulto que Sale al Evacuar',
      'Mucho Esfuerzo al Evacuar',
      'Estreñimiento',
    ],
    alias: ['hemorroides', 'hemorroide', 'almorranas', 'almorrana'],
  },

  // Fuente: MedlinePlus — Infecciones urinarias
  'Infección Urinaria': {
    sintomas: [
      'Dolor o Ardor al Orinar',
      'Ganas Urgentes de Orinar',
      'Orinar con Frecuencia',
      'Presión en el Bajo Vientre',
      'Orina con Color u Olor Extraño',
      'Sangre en la Orina',
      'Fiebre o Escalofríos',
      'Dolor en la Espalda o Costado',
    ],
    alias: ['infeccion urinaria', 'infecciones urinarias', 'infeccion de orina', 'infeccion en la orina', 'infeccion de vias urinarias', 'cistitis'],
  },

  // Fuente: MedlinePlus — Mareos y vértigo
  'Vértigo': {
    sintomas: [
      'Sensación de que Todo Gira',
      'Problemas de Equilibrio',
      'Aturdimiento',
      'Náuseas',
      'Empeora al Mover la Cabeza',
      'Zumbido en Oídos',
    ],
    alias: ['vertigo', 'vertigos', 'laberintitis', 'meniere', 'mareos'],
  },

  // Fuente: MedlinePlus — Cálculos biliares
  'Piedras en la Vesícula': {
    sintomas: [
      'Dolor en el Costado Derecho',
      'Dolor Después de Comer Grasas',
      'Dolor Hacia el Hombro Derecho',
      'Náuseas',
      'Vómitos',
      'Gases o Hinchazón Abdominal',
      'Piel u Ojos Amarillos',
    ],
    alias: ['vesicula', 'piedras en la vesicula', 'calculos biliares', 'calculos en la vesicula', 'colecistitis', 'colelitiasis', 'litiasis biliar'],
  },

  // Fuente: MedlinePlus — Lupus
  'Lupus': {
    sintomas: [
      'Dolor Articular',
      'Rigidez al Despertar',
      'Cansancio Extremo',
      'Fiebre sin Razón',
      'Mancha Roja en Mejillas y Nariz',
      'Sensibilidad al Sol',
      'Caída de Cabello',
      'Llagas en la Boca',
      'Dedos Morados con el Frío',
      'Dolor de Pecho al Respirar Hondo',
    ],
    alias: ['lupus'],
  },

  // Fuente: MedlinePlus — Psoriasis
  'Psoriasis': {
    sintomas: [
      'Placas Rojas con Escamas',
      'Picazón en la Piel',
      'Piel Engrosada o Agrietada',
      'Escamas en el Cuero Cabelludo',
      'Ardor en la Piel',
      'Dolor Articular',
    ],
    alias: ['psoriasis', 'soriasis', 'psoriasica', 'psoriasico'],
  },

  // Fuente: MedlinePlus — Enfermedad de Alzheimer
  'Alzheimer / Demencia': {
    sintomas: [
      'Olvido de Cosas Recientes',
      'Repetir las Mismas Preguntas',
      'Perderse en Lugares Conocidos',
      'Dificultad para Hablar o Escribir',
      'No Reconocer a Familiares',
      'Descuido del Aseo Personal',
      'Agresividad o Cambios de Conducta',
    ],
    alias: ['alzheimer', 'alzheimers', 'demencia', 'demencia senil', 'demencia vascular', 'deterioro cognitivo'],
  },

  // Fuente: MedlinePlus — Enfermedad de Parkinson
  'Parkinson': {
    sintomas: [
      'Temblores',
      'Rigidez en Brazos y Piernas',
      'Movimientos Lentos',
      'Problemas de Equilibrio',
      'Dificultad para Caminar',
      'Dificultad para Tragar o Hablar',
      'Tristeza o Sensación de Vacío',
      'Insomnio',
    ],
    alias: ['parkinson', 'parkinsonismo'],
  },

  // Fuente: MedlinePlus — Fibromas uterinos y Endometriosis
  'Miomas / Endometriosis': {
    sintomas: [
      'Menstruación Abundante',
      'Cólicos Menstruales Fuertes',
      'Dolor en el Bajo Vientre',
      'Sangrado Entre Menstruaciones',
      'Vientre Abultado o Pesado',
      'Orinar con Frecuencia',
      'Dolor en las Relaciones Sexuales',
      'Dolor de Espalda',
      'Dificultad para Embarazarse',
      'Cansancio Extremo',
    ],
    alias: ['mioma', 'miomas', 'miomatosis', 'fibroma uterino', 'fibromas uterinos', 'endometriosis', 'adenomiosis'],
  },

  // Fuente: MedlinePlus — Apnea del sueño
  'Apnea del Sueño': {
    sintomas: [
      'Ronquidos Fuertes',
      'Pausas en la Respiración al Dormir',
      'Despertar con Ahogo',
      'Somnolencia Durante el Día',
      'Dolor de Cabeza al Despertar',
      'Boca Seca',
      'Falta de Concentración',
    ],
    alias: ['apnea', 'apnea del sueno', 'apnea obstructiva', 'ronquidos'],
  },

  // Fuente: MedlinePlus — Neumonía (incluye cómo se presenta en adultos mayores)
  'Neumonía': {
    sintomas: [
      'Fiebre o Escalofríos',
      'Tos con Flema',
      'Falta de Aire',
      'Dolor de Pecho al Respirar o Toser',
      'Debilidad o Confusión Repentina',
      'Cansancio Extremo',
      'Náuseas',
    ],
    alias: ['neumonia', 'neumonias', 'pulmonia', 'infeccion pulmonar', 'infeccion en el pulmon', 'infeccion en los pulmones'],
  },

  // Fuente: MedlinePlus — Bronquitis aguda (la crónica se muestra como EPOC)
  'Bronquitis': {
    sintomas: [
      'Tos con Flema',
      'Falta de Aire',
      'Silbido en el Pecho',
      'Opresión en el Pecho',
      'Cansancio Extremo',
    ],
    alias: ['bronquitis', 'bronquitis aguda'],
  },

  // Fuente: MedlinePlus — Gripe (influenza) y Resfriado común
  'Gripe / Resfriado': {
    sintomas: [
      'Fiebre o Escalofríos',
      'Dolor de Garganta',
      'Nariz Tapada o Moqueo',
      'Estornudos Frecuentes',
      'Tos',
      'Dolores Musculares',
      'Dolor de Cabeza',
      'Cansancio Extremo',
    ],
    alias: ['gripe', 'gripa', 'influenza', 'resfriado', 'resfrio', 'resfriado comun', 'catarro', 'infeccion respiratoria', 'infecciones respiratorias'],
  },

  // Fuente: MedlinePlus — Amigdalitis y Dolor de garganta
  'Faringitis / Amigdalitis': {
    sintomas: [
      'Dolor de Garganta',
      'Dificultad para Tragar',
      'Amígdalas Rojas o Hinchadas',
      'Puntos Blancos en las Amígdalas',
      'Ganglios Inflamados en el Cuello',
      'Fiebre o Escalofríos',
      'Mal Aliento',
      'Ronquera',
    ],
    alias: ['faringitis', 'amigdalitis', 'anginas', 'amigdalas', 'laringitis', 'garganta inflamada', 'infeccion de garganta'],
  },

  // Fuente: MedlinePlus — Cáncer de pulmón
  'Cáncer de Pulmón': {
    sintomas: [
      'Tos que No se Quita',
      'Tos con Sangre',
      'Dolor o Presión en el Pecho',
      'Falta de Aire',
      'Silbido en el Pecho',
      'Ronquera',
      'Pérdida de Peso sin Razón',
      'Falta de Apetito',
      'Cansancio Extremo',
    ],
    alias: ['cancer de pulmon', 'cancer pulmonar', 'cancer en el pulmon', 'cancer en los pulmones', 'tumor en el pulmon', 'tumor pulmonar'],
  },

  // Fuente: MedlinePlus — Fibrosis pulmonar
  'Fibrosis Pulmonar': {
    sintomas: [
      'Falta de Aire',
      'Ahogo al Hacer Ejercicio',
      'Tos Seca que No Mejora',
      'Cansancio Extremo',
      'Pérdida de Peso sin Razón',
      'Dolores Musculares',
      'Dolor Articular',
      'Puntas de los Dedos Anchas',
    ],
    alias: ['fibrosis pulmonar', 'fibrosis', 'enfermedad pulmonar intersticial'],
  },
};

// Todos los diagnósticos con lista propia (primero los de la lista, después los otros)
const TODOS_LOS_DIAGNOSTICOS: Record<string, GrupoSintomas> = {
  ...SINTOMAS_POR_DIAGNOSTICO,
  ...SINTOMAS_OTROS_DIAGNOSTICOS,
};
const CLAVES_DIAGNOSTICO = Object.keys(TODOS_LOS_DIAGNOSTICOS);

// Minúsculas, sin tildes y sin signos. Se quitan las tildes a mano (sin
// String.normalize) para que funcione igual en Android, iPhone y web.
export function normalizarTexto(texto: string = ''): string {
  return String(texto)
    .toLowerCase()
    .replace(/[áàäâã]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöôõ]/g, 'o')
    .replace(/[úùüû]/g, 'u')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Diagnósticos con sus listas: los del servidor (si llegaron) o los que trae la app
function gruposDeDiagnosticos(catalogo?: Catalogo | null): Record<string, GrupoSintomas> {
  return catalogo ? catalogo.diagnosticos : TODOS_LOS_DIAGNOSTICOS;
}

// Nombres o alias de ese diagnóstico que aparecen en el texto (ya normalizado)
function aliasEncontrados(
  textoNormalizado: string,
  clave: string,
  grupos: Record<string, GrupoSintomas>
): string[] {
  const grupo = grupos[clave];
  const nombres = [clave, ...(grupo.alias || [])].map(normalizarTexto).filter(Boolean);
  const conEspacios = ` ${textoNormalizado} `;
  return nombres.filter((nombre) => conEspacios.includes(` ${nombre} `));
}

// Diagnósticos que menciona un texto libre. Si el nombre de uno contiene al de otro más
// general, gana el más específico: "cáncer de pulmón" muestra Cáncer de Pulmón (no
// Cáncer + EPOC) y "bronquitis crónica" muestra EPOC (no también Bronquitis).
function diagnosticosEnTexto(textoNormalizado: string, grupos: Record<string, GrupoSintomas>): string[] {
  if (!textoNormalizado) return [];
  const claves = grupos === TODOS_LOS_DIAGNOSTICOS ? CLAVES_DIAGNOSTICO : Object.keys(grupos);
  const coincidencias = claves
    .map((clave) => ({ clave, alias: aliasEncontrados(textoNormalizado, clave, grupos) }))
    .filter((c) => c.alias.length > 0);
  const contiene = (largo: string, corto: string) =>
    largo.length > corto.length && ` ${largo} `.includes(` ${corto} `);
  return coincidencias
    .filter((c) => !c.alias.every((a) =>
      coincidencias.some((otra) => otra.clave !== c.clave && otra.alias.some((b) => contiene(b, a)))
    ))
    .map((c) => c.clave);
}

// Diagnósticos con lista propia, en el orden en que el paciente los eligió,
// más los que se reconozcan en lo que escribió en "¿Tiene otro?"
export function diagnosticosReconocidos(
  diagnosticos: string[] = [],
  otros: string = '',
  catalogo?: Catalogo | null
): string[] {
  const grupos = gruposDeDiagnosticos(catalogo);
  const encontrados: string[] = [];
  const agregar = (clave: string) => {
    if (!encontrados.includes(clave)) encontrados.push(clave);
  };

  (Array.isArray(diagnosticos) ? diagnosticos : []).forEach((diagnostico) => {
    if (typeof diagnostico !== 'string') return;
    if (grupos[diagnostico]) {
      agregar(diagnostico);
      return;
    }
    diagnosticosEnTexto(normalizarTexto(diagnostico), grupos).forEach(agregar);
  });

  diagnosticosEnTexto(normalizarTexto(typeof otros === 'string' ? otros : ''), grupos).forEach(agregar);

  return encontrados;
}

// Arma una sección de síntomas por cada diagnóstico reconocido (sin repetir un
// síntoma en dos secciones) y la lista general sin los que ya se mostraron.
// catalogo: listas del servidor (null o sin pasar = las de este archivo).
export function armarListasDeSintomas(
  diagnosticos: string[] = [],
  otros: string = '',
  catalogo?: Catalogo | null
): { secciones: SeccionSintomas[]; generales: string[] } {
  const grupos = gruposDeDiagnosticos(catalogo);
  const yaMostrados = new Set<string>();
  const secciones: SeccionSintomas[] = [];

  diagnosticosReconocidos(diagnosticos, otros, catalogo).forEach((clave) => {
    const sintomas = grupos[clave].sintomas.filter((sintoma) => {
      const normalizado = normalizarTexto(sintoma);
      if (yaMostrados.has(normalizado)) return false;
      yaMostrados.add(normalizado);
      return true;
    });
    if (sintomas.length > 0) secciones.push({ diagnostico: clave, sintomas });
  });

  const listaGeneral = catalogo && catalogo.sintomasGenerales.length > 0 ? catalogo.sintomasGenerales : SINTOMAS_GENERALES;
  const generales = listaGeneral.filter((sintoma) => !yaMostrados.has(normalizarTexto(sintoma)));

  return { secciones, generales };
}

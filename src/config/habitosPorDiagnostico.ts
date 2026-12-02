// src/config/habitosPorDiagnostico.ts
// Hábitos que se muestran en "HÁBITOS Y DIETA" según el diagnóstico y los síntomas
// que el paciente marcó antes (pedido de NaturMD: si es diabético, que le
// pregunte si toma gaseosa, si no hace actividad, etc., y no una lista general).
//
// Cómo funciona:
// - Los diagnósticos se reconocen igual que en la pantalla de síntomas
//   (src/config/sintomasPorDiagnostico.ts): los botones + lo escrito en "¿Tiene otro?".
//   Por eso la clave de HABITOS_POR_DIAGNOSTICO debe ser igual a la de ese archivo.
// - HABITOS_POR_SINTOMA: si un síntoma marcado (o lo escrito en "Escribe otro síntoma")
//   contiene alguna de las "palabras", se agregan esos hábitos en "Por sus síntomas".
// - Si no hay nada reconocido, se muestra la lista general de siempre.
// - Si un hábito ya existe en otra lista, usar exactamente el mismo texto para que no
//   aparezca repetido en pantalla.
// - Cada diagnóstico indica de dónde salió su lista:
//     "NaturMD" = clases y protocolos propios (scripts/protocolos.json del backend)
//     "MedlinePlus"  = biblioteca médica del NIH en español: https://medlineplus.gov/spanish/
//     "lista general" = hábitos de riesgo conocidos; conviene que el equipo de NaturMD la revise.

// Estas listas viven ahora también en el backend y el equipo de NaturMD las edita en
// /admin/catalogo.html; la app usa las del servidor cuando las tiene y estas si no hay conexión.

import { diagnosticosReconocidos, normalizarTexto } from './sintomasPorDiagnostico';
import type { Catalogo } from './catalogo';

export type SeccionHabitos = {
  titulo: string;
  tipo: 'diagnostico' | 'sintomas';
  habitos: string[];
};

export type ReglaHabitosPorSintoma = {
  palabras: string[];
  habitos: string[];
};

// Lista general ("Otros hábitos"): solo malos hábitos, porque el paciente marca lo que
// debe mejorar. Se muestra completa cuando no hay diagnóstico ni síntomas, y como
// "Ver otros hábitos" (sin repetir los de arriba) cuando sí los hay.
export const HABITOS_GENERALES: string[] = [
  'No hago ejercicio regular', 'Bebo poca agua',
  'Mucha comida rápida', 'Exceso de azúcar / dulces',
  'Fumo tabaco / vapeo', 'Consumo alcohol frecuente',
  'Duermo menos de 6 horas', 'Paso mucho tiempo sentado',
  'No tengo una dieta balanceada', 'Como a deshoras o salto comidas',
  'Tomo gaseosas o refrescos', 'Como con mucha sal',
  'Como frituras seguido', 'Vivo con mucho estrés',
];

// =====================================================================
// HÁBITOS POR DIAGNÓSTICO
// =====================================================================
export const HABITOS_POR_DIAGNOSTICO: Record<string, string[]> = {
  // ----- Diagnósticos de la lista (botones) -----

  // Fuente: NaturMD — Clase 2 (28/04/2026) y Q&A Diabetes (25/06/2026): azúcar y
  // harinas, jugos azucarados, edulcorantes, sedentarismo, ansiedad, sueño, glucómetro
  'Diabetes': [
    'Tomo gaseosas o refrescos',
    'Tomo jugos azucarados',
    'Exceso de azúcar / dulces',
    'Como mucho pan, arroz o harinas',
    'Como poca verdura o fibra',
    'Uso endulzantes artificiales',
    'No hago ejercicio regular',
    'Como por ansiedad o nervios',
    'Duermo menos de 6 horas',
    'No mido mi azúcar en casa',
  ],

  // Fuente: NaturMD — Clase 9 Presión Alta (15/06/2026): sal, procesados, estrés,
  // tabaco, alcohol, sueño, dejar la medicación sin síntomas, medirse la presión
  'Presión Alta': [
    'Como con mucha sal',
    'Como embutidos o comida enlatada',
    'Mucha comida rápida',
    'No hago ejercicio regular',
    'Vivo con mucho estrés',
    'Fumo tabaco / vapeo',
    'Consumo alcohol frecuente',
    'Duermo menos de 6 horas',
    'Dejo la pastilla si me siento bien',
    'No me mido la presión en casa',
  ],

  // Fuente: NaturMD — Clase 18 Colesterol (18/08/2026): grasas saturadas, sobrepeso,
  // sedentarismo, tabaco, estrés, dietas de solo carne; grasas buenas
  'Colesterol Alto': [
    'Como frituras seguido',
    'Como mucha carne con grasa',
    'Cocino con manteca o mantequilla',
    'Mucha comida rápida',
    'Casi no como pescado ni nueces',
    'Hago dieta keto o de solo carne',
    'No hago ejercicio regular',
    'Fumo tabaco / vapeo',
    'Vivo con mucho estrés',
  ],

  // Fuente: NaturMD — Clase 8 Artritis (11/06/2026): pan, azúcar y embutidos
  // inflaman; sobrecarga y uso excesivo; factor emocional
  'Artritis / Artrosis': [
    'Como mucho pan, arroz o harinas',
    'Exceso de azúcar / dulces',
    'Como embutidos o comida enlatada',
    'Hago trabajo pesado o repetitivo',
    'No hago ejercicio regular',
    'Paso mucho tiempo sentado',
    'Tomo pastillas para el dolor',
    'Vivo con mucho estrés',
  ],

  // Fuente: MedlinePlus — Osteoporosis (calcio y vitamina D, inactividad, tabaco, alcohol,
  // corticoides e inhibidores de la bomba de protones como el omeprazol)
  'Osteoporosis': [
    'Consumo pocos lácteos o calcio',
    'Casi no tomo sol',
    'No hago ejercicio regular',
    'Fumo tabaco / vapeo',
    'Consumo alcohol frecuente',
    'Tomo corticoides (cortisona)',
    'Tomo omeprazol por mucho tiempo',
  ],

  // Fuente: NaturMD — Clase 21 Tiroides (08/09/2026) y Clase 3: harinas y azúcar,
  // brócoli/coliflor, yodo (pescado), dieta desorganizada, estrés, sueño, sedentarismo
  'Hipotiroidismo': [
    'Como mucho pan, arroz o harinas',
    'Exceso de azúcar / dulces',
    'Como mucho brócoli o coliflor',
    'Como poco pescado o mariscos',
    'Como a deshoras o salto comidas',
    'Vivo con mucho estrés',
    'Duermo menos de 6 horas',
    'No hago ejercicio regular',
    'Consumo alcohol frecuente',
  ],

  // Fuente: MedlinePlus — Gastritis (antiinflamatorios, alcohol) y Reflujo (picante,
  // cafeína, grasas, porciones grandes, comer antes de acostarse, tabaco)
  'Gastritis / Úlcera': [
    'Tomo pastillas para el dolor',
    'Consumo alcohol frecuente',
    'Como comida muy picante',
    'Tomo mucho café',
    'Como frituras seguido',
    'Ceno tarde y me acuesto enseguida',
    'Como porciones grandes',
    'Paso muchas horas sin comer',
    'Fumo tabaco / vapeo',
  ],

  // Fuente: MedlinePlus — Agrandamiento de la próstata, cuidados en casa (líquidos de noche,
  // cafeína y alcohol después de la cena, no aguantar la orina, antigripales, ejercicio, estrés)
  'Problemas de Próstata': [
    'Tomo muchos líquidos de noche',
    'Tomo café o alcohol de noche',
    'Aguanto las ganas de orinar',
    'Tomo antigripales seguido',
    'No hago ejercicio regular',
    'Vivo con mucho estrés',
  ],

  // Fuente: MedlinePlus — Manejo de la menopausia en casa (cafeína y energizantes, alcohol,
  // tabaco, relajación, comer a horas regulares, calcio, ejercicio)
  'Menopausia': [
    'Tomo mucho café',
    'Tomo bebidas energéticas',
    'Consumo alcohol frecuente',
    'Fumo tabaco / vapeo',
    'Vivo con mucho estrés',
    'Como a deshoras o salto comidas',
    'Consumo pocos lácteos o calcio',
    'No hago ejercicio regular',
  ],

  // Fuente: NaturMD — Clase 9 y Clase 11 (falta de actividad) + lista general
  'Cardiopatía': [
    'Fumo tabaco / vapeo',
    'Como con mucha sal',
    'Como frituras seguido',
    'Consumo alcohol frecuente',
    'No hago ejercicio regular',
    'Vivo con mucho estrés',
    'Tomo bebidas energéticas',
    'Dejo la pastilla si me siento bien',
  ],

  // Fuente: MedlinePlus — Asma (desencadenantes: humo, mascotas, polvo, moho, químicos)
  'Asma': [
    'Fumo o vivo con fumadores',
    'Tengo mascotas dentro de casa',
    'Hay mucho polvo en mi casa',
    'Hay humedad o moho en mi casa',
    'Uso cloro o químicos al limpiar',
    'Cocino con leña o carbón',
    'Uso el inhalador solo en crisis',
  ],

  // Fuente: MedlinePlus — EPOC (tabaco, humo ajeno, gases en el trabajo, fuego para
  // cocinar sin ventilación)
  'EPOC (Pulmones)': [
    'Fumo o vivo con fumadores',
    'Cocino con leña o carbón',
    'Trabajo con polvo, humo o químicos',
    'No hago ejercicio regular',
    'Uso el inhalador solo en crisis',
  ],

  // Fuente: MedlinePlus — Migraña (desencadenantes: saltar comidas, dormir poco, estrés,
  // cafeína, alcohol, humo, quesos, chocolate, carnes con nitratos, perfumes)
  'Migraña Crónica': [
    'Como a deshoras o salto comidas',
    'Duermo menos de 6 horas',
    'Vivo con mucho estrés',
    'Tomo mucho café',
    'Consumo alcohol frecuente',
    'Fumo o vivo con fumadores',
    'Como quesos maduros o chocolate',
    'Como embutidos o comida enlatada',
    'Uso perfumes o aromatizantes',
  ],

  // Fuente: NaturMD — Clase 12 Daño Renal (azúcar y presión controladas) y Clase 2
  // (la proteína daña el riñón; dietas de solo carne) + lista general
  'Insuficiencia Renal': [
    'Como con mucha sal',
    'Como mucha carne o proteína',
    'Hago dieta keto o de solo carne',
    'Tomo pastillas para el dolor',
    'Tomo gaseosas o refrescos',
    'No controlo mi azúcar ni presión',
    'Dejo la pastilla si me siento bien',
  ],

  // Fuente: MedlinePlus — Cataratas (sol sin protección, tabaco, alcohol, corticoides,
  // diabetes, dieta) + lista general (glaucoma: gotas y controles)
  'Glaucoma / Cataratas': [
    'Salgo al sol sin lentes oscuros',
    'Fumo tabaco / vapeo',
    'Consumo alcohol frecuente',
    'Tomo corticoides (cortisona)',
    'No controlo mi azúcar ni presión',
    'Como poca verdura o fibra',
    'Olvido mis gotas para los ojos',
    'No me reviso la vista hace años',
  ],

  // Fuente: MedlinePlus — Cambiar sus hábitos de sueño (cafeína, alcohol, tabaco, siestas,
  // pantallas, horarios, cenas pesadas, ejercicio)
  'Insomnio Crónico': [
    'Tomo café en la tarde o noche',
    'Uso el celular o la TV en la cama',
    'Me acuesto a horas distintas',
    'Duermo siestas largas',
    'Ceno tarde y me acuesto enseguida',
    'Consumo alcohol frecuente',
    'Fumo tabaco / vapeo',
    'No hago ejercicio regular',
    'Vivo con mucho estrés',
  ],

  // Fuente: MedlinePlus — Depresión (alcohol) + lista general
  'Ansiedad / Depresión': [
    'Tomo mucho café',
    'Consumo alcohol frecuente',
    'Fumo tabaco / vapeo',
    'No hago ejercicio regular',
    'Duermo menos de 6 horas',
    'Paso muchas horas en pantallas',
    'Como por ansiedad o nervios',
  ],

  // Fuente: NaturMD — Clase 2 (mala alimentación, sedentarismo, ansiedad) + lista general
  'Obesidad': [
    'Tomo gaseosas o refrescos',
    'Mucha comida rápida',
    'Exceso de azúcar / dulces',
    'Como porciones grandes',
    'Como entre comidas (picoteo)',
    'Como por ansiedad o nervios',
    'No hago ejercicio regular',
    'Paso mucho tiempo sentado',
    'Duermo menos de 6 horas',
  ],

  // Fuente: MedlinePlus — Gota (cerveza, carnes rojas, bebidas azucaradas, diuréticos)
  // + lista general (mariscos, agua)
  'Ácido Úrico / Gota': [
    'Como carne roja o vísceras seguido',
    'Como mariscos seguido',
    'Tomo cerveza seguido',
    'Tomo gaseosas o refrescos',
    'Tomo diuréticos para la presión',
    'Bebo poca agua',
  ],

  // Fuente: NaturMD — Clase 5 Hígado Graso (19/05/2026): azúcar y grasa, fructosa,
  // alcohol, sedentarismo, estrés, agua
  'Hígado Graso': [
    'Exceso de azúcar / dulces',
    'Tomo gaseosas o refrescos',
    'Tomo jugos azucarados',
    'Como frituras seguido',
    'Consumo alcohol frecuente',
    'No hago ejercicio regular',
    'Vivo con mucho estrés',
    'Bebo poca agua',
  ],

  // ----- Otros diagnósticos (se reconocen en "¿Tiene otro?") -----

  // Fuente: NaturMD — Clase 21 Tiroides (estrés, sueño) + lista general
  'Hipertiroidismo': [
    'Tomo mucho café',
    'Tomo bebidas energéticas',
    'Vivo con mucho estrés',
    'Duermo menos de 6 horas',
    'Fumo tabaco / vapeo',
    'Tomo suplementos de yodo o algas',
  ],

  // Fuente: NaturMD — Clase 6 (algunas personas con presión baja necesitan sal) +
  // MedlinePlus — Presión arterial baja (ponerse de pie rápido) + lista general
  'Presión Baja': [
    'Bebo poca agua',
    'Me levanto de golpe',
    'Paso muchas horas sin comer',
    'Como casi sin sal',
    'Consumo alcohol frecuente',
  ],

  // Fuente: NaturMD — Clase 17 Colitis (estrés, procesados, pan, agua) + lista general
  'Colitis / Colon Irritable': [
    'Vivo con mucho estrés',
    'Como mucha comida procesada',
    'Como mucho pan, arroz o harinas',
    'Como comida muy picante',
    'Tomo mucho café',
    'Como frituras seguido',
    'Tomo leche aunque me cae mal',
    'Bebo poca agua',
  ],

  // Fuente: NaturMD — Clase 7 Neuropatía (diabetes, alcohol, déficit de vitaminas,
  // circulación, estrés, falta de sueño)
  'Neuropatía': [
    'Consumo alcohol frecuente',
    'No controlo mi azúcar ni presión',
    'Como poca carne, pollo o pescado',
    'No hago ejercicio regular',
    'Fumo tabaco / vapeo',
    'Vivo con mucho estrés',
    'Duermo menos de 6 horas',
  ],

  // Fuente: NaturMD — Clase 15 Várices (sedentarismo, ejercicio, agua) + lista general
  'Várices / Mala Circulación': [
    'Paso muchas horas de pie',
    'Paso mucho tiempo sentado',
    'No hago ejercicio regular',
    'Bebo poca agua',
    'Uso tacones seguido',
    'Uso ropa muy ajustada',
    'Fumo tabaco / vapeo',
  ],

  // Fuente: NaturMD — Clase 20 Ovario Poliquístico (dieta e insulina, ejercicio
  // excesivo de alta intensidad, sueño, estrés)
  'Ovario Poliquístico': [
    'Exceso de azúcar / dulces',
    'Como mucho pan, arroz o harinas',
    'Tomo gaseosas o refrescos',
    'No hago ejercicio regular',
    'Entreno muy intenso a diario',
    'Duermo menos de 6 horas',
    'Vivo con mucho estrés',
  ],

  // Fuente: NaturMD — Clase 6 Retención de Líquidos (sal, pan, procesados, comida
  // chatarra, azúcar, sedentarismo, estrés)
  'Retención de Líquidos': [
    'Como con mucha sal',
    'Como mucho pan, arroz o harinas',
    'Como mucha comida procesada',
    'Mucha comida rápida',
    'Exceso de azúcar / dulces',
    'Paso mucho tiempo sentado',
    'No hago ejercicio regular',
    'Bebo poca agua',
    'Vivo con mucho estrés',
  ],

  // Fuente: NaturMD — Clase 10 Estreñimiento (agua, fibra, ultraprocesados,
  // sedentarismo, aguantar las ganas, medicamentos como hierro y antiácidos, emociones)
  'Estreñimiento Crónico': [
    'Bebo poca agua',
    'Como poca verdura o fibra',
    'Como mucha comida procesada',
    'No hago ejercicio regular',
    'Aguanto las ganas de ir al baño',
    'Tomo hierro o antiácidos seguido',
    'Vivo con mucho estrés',
  ],

  // Fuente: NaturMD — Clase 13 Cáncer (toxinas, mala alimentación, procesados y
  // azucarados, estrés)
  'Cáncer': [
    'Como mucha comida procesada',
    'Exceso de azúcar / dulces',
    'Fumo tabaco / vapeo',
    'Consumo alcohol frecuente',
    'Vivo con mucho estrés',
    'Como poca verdura o fibra',
    'No hago ejercicio regular',
  ],

  // Fuente: NaturMD — Clase 11 Cansancio (descanso no reparador, estrés) y Clase 2
  // (subidas y bajadas de azúcar por jugos y comidas)
  'Fatiga Crónica': [
    'Duermo menos de 6 horas',
    'Uso el celular o la TV en la cama',
    'Vivo con mucho estrés',
    'Tomo jugos azucarados',
    'Exceso de azúcar / dulces',
    'Como a deshoras o salto comidas',
    'Tomo mucho café',
    'No hago ejercicio regular',
  ],

  // Fuente: lista general
  'Hernia de Disco / Ciática': [
    'Levanto cosas pesadas',
    'Hago trabajo pesado o repetitivo',
    'Paso mucho tiempo sentado',
    'Manejo muchas horas al día',
    'No hago ejercicio regular',
    'Fumo tabaco / vapeo',
  ],

  // Fuente: lista general
  'Fibromialgia': [
    'Duermo menos de 6 horas',
    'Vivo con mucho estrés',
    'No hago ejercicio regular',
    'Paso mucho tiempo sentado',
    'Tomo mucho café',
    'Tomo pastillas para el dolor',
  ],

  // Fuente: MedlinePlus — Anemia por falta de hierro (dieta, vegetarianos, antiinflamatorios,
  // antiácidos, vitamina C)
  'Anemia': [
    'Como poca carne, pollo o pescado',
    'Como pocos frijoles o lentejas',
    'Como poca fruta',
    'Soy vegetariano/a',
    'Tomo pastillas para el dolor',
    'Tomo antiácidos seguido',
  ],

  // Fuente: MedlinePlus — Asma y Rinitis alérgica (desencadenantes)
  'Alergias / Rinitis': [
    'Tengo mascotas dentro de casa',
    'Hay mucho polvo en mi casa',
    'Hay humedad o moho en mi casa',
    'Fumo o vivo con fumadores',
    'Uso perfumes o aromatizantes',
    'Uso cloro o químicos al limpiar',
  ],

  // Fuente: MedlinePlus — Hemorroides (fibra, agua, esfuerzo, mucho tiempo en el inodoro,
  // levantar peso)
  'Hemorroides': [
    'Como poca verdura o fibra',
    'Bebo poca agua',
    'Hago mucha fuerza al evacuar',
    'Paso mucho rato sentado en el baño',
    'Levanto cosas pesadas',
    'Aguanto las ganas de ir al baño',
  ],

  // Fuente: lista general
  'Infección Urinaria': [
    'Bebo poca agua',
    'Aguanto las ganas de orinar',
    'No orino después de las relaciones',
    'Uso ropa muy ajustada',
  ],

  // Fuente: lista general
  'Vértigo': [
    'Me levanto de golpe',
    'Bebo poca agua',
    'Como con mucha sal',
    'Tomo mucho café',
    'Consumo alcohol frecuente',
    'Duermo menos de 6 horas',
  ],

  // Fuente: lista general (MedlinePlus — Cálculos biliares: sobrepeso)
  'Piedras en la Vesícula': [
    'Como frituras seguido',
    'Como mucha carne con grasa',
    'Hago dietas para bajar rápido',
    'Paso muchas horas sin comer',
    'Como poca verdura o fibra',
    'No hago ejercicio regular',
  ],

  // Fuente: MedlinePlus — Lupus (sensibilidad al sol) + lista general
  'Lupus': [
    'Salgo al sol sin protector solar',
    'Vivo con mucho estrés',
    'Duermo menos de 6 horas',
    'Fumo tabaco / vapeo',
    'Olvido tomar mis medicamentos',
  ],

  // Fuente: MedlinePlus — Psoriasis (estrés, piel seca, quemaduras de sol, lesiones en la piel)
  'Psoriasis': [
    'Vivo con mucho estrés',
    'Me baño con agua muy caliente',
    'Me quemo con el sol seguido',
    'Me rasco o lastimo la piel',
  ],

  // Fuente: lista general
  'Alzheimer / Demencia': [
    'No hago ejercicio regular',
    'Casi no salgo ni converso',
    'Casi no leo ni ejercito la mente',
    'Duermo menos de 6 horas',
    'Consumo alcohol frecuente',
    'No controlo mi azúcar ni presión',
  ],

  // Fuente: lista general
  'Parkinson': [
    'No hago ejercicio regular',
    'Bebo poca agua',
    'Como poca verdura o fibra',
    'Olvido tomar mis medicamentos',
    'Duermo menos de 6 horas',
    'Vivo con mucho estrés',
  ],

  // Fuente: NaturMD — Clase 20 (los miomas se relacionan con la circulación) + lista general
  'Miomas / Endometriosis': [
    'Como carne roja o vísceras seguido',
    'Como poca verdura o fibra',
    'Consumo alcohol frecuente',
    'No hago ejercicio regular',
    'Vivo con mucho estrés',
  ],

  // Fuente: MedlinePlus — Apnea obstructiva del sueño (alcohol o somníferos antes de
  // acostarse, dormir boca arriba, bajar de peso)
  'Apnea del Sueño': [
    'Tomo alcohol antes de dormir',
    'Tomo pastillas para dormir',
    'Duermo boca arriba',
    'No hago ejercicio regular',
  ],

  // Fuente: MedlinePlus — Neumonía (fumar, alcohol en exceso, mala alimentación)
  'Neumonía': [
    'Fumo o vivo con fumadores',
    'Consumo alcohol frecuente',
    'No tengo una dieta balanceada',
    'Cocino con leña o carbón',
  ],

  // Fuente: MedlinePlus — Bronquitis aguda (humo, polvo y gases; virus por no lavarse las manos)
  'Bronquitis': [
    'Fumo o vivo con fumadores',
    'Trabajo con polvo, humo o químicos',
    'Cocino con leña o carbón',
    'Me lavo poco las manos',
  ],

  // Fuente: MedlinePlus — Gripe y Resfriado común (lavado de manos) + lista general
  'Gripe / Resfriado': [
    'Me lavo poco las manos',
    'Duermo menos de 6 horas',
    'Bebo poca agua',
    'Fumo o vivo con fumadores',
    'Vivo con mucho estrés',
  ],

  // Fuente: MedlinePlus — Dolor de garganta (fumar, resfriados) + lista general (voz)
  'Faringitis / Amigdalitis': [
    'Fumo o vivo con fumadores',
    'Me lavo poco las manos',
    'Bebo poca agua',
    'Grito o fuerzo mucho la voz',
  ],

  // Fuente: MedlinePlus — Cáncer de pulmón (tabaco, humo ajeno, químicos en el trabajo)
  // + NaturMD Clase 13 (mala alimentación)
  'Cáncer de Pulmón': [
    'Fumo o vivo con fumadores',
    'Trabajo con polvo, humo o químicos',
    'Cocino con leña o carbón',
    'No tengo una dieta balanceada',
  ],

  // Fuente: MedlinePlus — Fibrosis pulmonar (contaminantes del ambiente) + lista general
  'Fibrosis Pulmonar': [
    'Fumo o vivo con fumadores',
    'Trabajo con polvo, humo o químicos',
    'Cocino con leña o carbón',
    'No hago ejercicio regular',
  ],
};

// =====================================================================
// HÁBITOS POR SÍNTOMA (sirve también cuando el paciente no tiene diagnóstico)
// Las palabras van en minúsculas y sin tildes; se buscan como palabras completas
// dentro de cada síntoma marcado. Armadas con las mismas fuentes de arriba.
// =====================================================================
export const HABITOS_POR_SINTOMA: ReglaHabitosPorSintoma[] = [
  { // Sueño
    palabras: ['insomnio', 'dificultad para dormirse', 'despertar varias veces', 'despertar muy temprano', 'sueno que no descansa', 'somnolencia'],
    habitos: ['Tomo café en la tarde o noche', 'Uso el celular o la TV en la cama', 'Me acuesto a horas distintas', 'Duermo siestas largas'],
  },
  { // Cansancio
    palabras: ['cansancio', 'agotamiento', 'debilidad o falta de fuerza'],
    habitos: ['Duermo menos de 6 horas', 'Tomo jugos azucarados', 'Como a deshoras o salto comidas', 'No hago ejercicio regular'],
  },
  { // Dolor de cabeza
    palabras: ['dolor de cabeza', 'lado de la cabeza', 'dolor que palpita'],
    habitos: ['Duermo menos de 6 horas', 'Tomo mucho café', 'Como a deshoras o salto comidas', 'Paso muchas horas en pantallas', 'Bebo poca agua'],
  },
  { // Estómago: acidez, ardor, llenura, náuseas
    palabras: ['acidez', 'ardor en el estomago', 'boca del estomago', 'llenura', 'nauseas', 'pesadez despues de comer', 'digestion lenta', 'dolor entre comidas'],
    habitos: ['Ceno tarde y me acuesto enseguida', 'Como comida muy picante', 'Tomo mucho café', 'Como frituras seguido', 'Paso muchas horas sin comer'],
  },
  { // Intestino lento
    palabras: ['estrenimiento', 'heces duras', 'evacuar', 'evacuacion incompleta', 'hemorroides'],
    habitos: ['Bebo poca agua', 'Como poca verdura o fibra', 'Aguanto las ganas de ir al baño'],
  },
  { // Gases, diarrea, cólicos
    palabras: ['gases', 'hinchazon abdominal', 'diarrea', 'colicos abdominales'],
    habitos: ['Como mucha comida procesada', 'Tomo leche aunque me cae mal', 'Como mucho pan, arroz o harinas', 'Vivo con mucho estrés'],
  },
  { // Hinchazón / retención
    palabras: ['hinchazon de pies', 'manos hinchadas', 'parpados hinchados', 'retencion de liquidos', 'piernas pesadas'],
    habitos: ['Como con mucha sal', 'Paso muchas horas de pie', 'Paso mucho tiempo sentado'],
  },
  { // Orina
    palabras: ['orinar', 'orina', 'vejiga'],
    habitos: ['Tomo muchos líquidos de noche', 'Aguanto las ganas de orinar', 'Tomo café o alcohol de noche'],
  },
  { // Mareos
    palabras: ['mareos', 'aturdimiento', 'desmayos', 'todo gira'],
    habitos: ['Bebo poca agua', 'Me levanto de golpe', 'Paso muchas horas sin comer'],
  },
  { // Palpitaciones, temblores, nervios
    palabras: ['palpitaciones', 'temblores', 'nervios', 'nerviosismo', 'inquietud'],
    habitos: ['Tomo mucho café', 'Tomo bebidas energéticas', 'Vivo con mucho estrés'],
  },
  { // Espalda y cuello
    palabras: ['dolor de espalda', 'mover el cuello', 'baja por la pierna', 'baja por el brazo', 'dolor en la nuca'],
    habitos: ['Paso mucho tiempo sentado', 'Levanto cosas pesadas', 'Manejo muchas horas al día'],
  },
  { // Articulaciones
    palabras: ['dolor articular', 'articulaciones', 'articulacion', 'rodillas'],
    habitos: ['Como embutidos o comida enlatada', 'Exceso de azúcar / dulces', 'Hago trabajo pesado o repetitivo'],
  },
  { // Respiración
    palabras: ['falta de aire', 'ahogo', 'tos', 'silbido en el pecho', 'opresion en el pecho'],
    habitos: ['Fumo o vivo con fumadores', 'Cocino con leña o carbón', 'Hay humedad o moho en mi casa'],
  },
  { // Calores y sudores
    palabras: ['sofocos', 'calores', 'sudores nocturnos', 'sudoracion excesiva'],
    habitos: ['Tomo mucho café', 'Tomo bebidas energéticas', 'Consumo alcohol frecuente'],
  },
  { // Piel
    palabras: ['picazon en la piel', 'piel seca', 'placas rojas', 'piel engrosada', 'ardor en la piel'],
    habitos: ['Me baño con agua muy caliente', 'Bebo poca agua', 'Vivo con mucho estrés'],
  },
  { // Vista
    palabras: ['vision', 'lentes', 'leer'],
    habitos: ['Paso muchas horas en pantallas', 'No me reviso la vista hace años', 'Salgo al sol sin lentes oscuros'],
  },
  { // Memoria y concentración
    palabras: ['memoria', 'concentracion', 'olvido'],
    habitos: ['Duermo menos de 6 horas', 'Casi no leo ni ejercito la mente', 'Paso muchas horas en pantallas'],
  },
  { // Azúcar: sed, hambre, ansiedad por comer
    palabras: ['sed excesiva', 'hambre constante', 'ansiedad por comer'],
    habitos: ['Tomo gaseosas o refrescos', 'Tomo jugos azucarados', 'Exceso de azúcar / dulces'],
  },
  { // Calambres
    palabras: ['calambres'],
    habitos: ['Bebo poca agua', 'Consumo pocos lácteos o calcio'],
  },
  { // Zumbido en los oídos
    palabras: ['zumbido'],
    habitos: ['Escucho música a volumen alto', 'Tomo mucho café', 'Como con mucha sal'],
  },
];

// true si el texto (ya normalizado) contiene la palabra o frase como palabras completas
function contienePalabra(textoNormalizado: string, palabra: string): boolean {
  const buscada = normalizarTexto(palabra);
  return !!buscada && ` ${textoNormalizado} `.includes(` ${buscada} `);
}

// Arma las secciones de hábitos: una por diagnóstico reconocido, otra "Por sus síntomas",
// y la lista general ("Ver otros hábitos") sin los que ya se mostraron.
// catalogo: listas del servidor (null o sin pasar = las de este archivo).
export function armarListasDeHabitos(
  diagnosticos: string[] = [],
  otros: string = '',
  sintomas: string[] = [],
  otroSintoma: string = '',
  catalogo?: Catalogo | null
): { secciones: SeccionHabitos[]; generales: string[] } {
  const yaMostrados = new Set<string>();
  const sinRepetir = (lista: string[]) =>
    lista.filter((habito) => {
      const normalizado = normalizarTexto(habito);
      if (yaMostrados.has(normalizado)) return false;
      yaMostrados.add(normalizado);
      return true;
    });

  const secciones: SeccionHabitos[] = [];

  diagnosticosReconocidos(diagnosticos, otros, catalogo).forEach((clave) => {
    const lista = catalogo
      ? (catalogo.diagnosticos[clave] ? catalogo.diagnosticos[clave].habitos : [])
      : (HABITOS_POR_DIAGNOSTICO[clave] || []);
    const habitos = sinRepetir(lista);
    if (habitos.length > 0) secciones.push({ titulo: clave, tipo: 'diagnostico', habitos });
  });

  const textosSintomas = [
    ...(Array.isArray(sintomas) ? sintomas : []),
    typeof otroSintoma === 'string' ? otroSintoma : '',
  ]
    .filter((texto) => typeof texto === 'string')
    .map(normalizarTexto)
    .filter(Boolean);

  const reglas = catalogo && catalogo.reglasHabitos.length > 0 ? catalogo.reglasHabitos : HABITOS_POR_SINTOMA;
  const porSintomas: string[] = [];
  reglas.forEach((regla) => {
    const aplica = textosSintomas.some((texto) => regla.palabras.some((palabra) => contienePalabra(texto, palabra)));
    if (aplica) porSintomas.push(...regla.habitos);
  });
  const habitosPorSintomas = sinRepetir(porSintomas);
  if (habitosPorSintomas.length > 0) {
    secciones.push({ titulo: 'Por sus síntomas', tipo: 'sintomas', habitos: habitosPorSintomas });
  }

  const listaGeneral = catalogo && catalogo.habitosGenerales.length > 0 ? catalogo.habitosGenerales : HABITOS_GENERALES;
  const generales = listaGeneral.filter((habito) => !yaMostrados.has(normalizarTexto(habito)));

  return { secciones, generales };
}

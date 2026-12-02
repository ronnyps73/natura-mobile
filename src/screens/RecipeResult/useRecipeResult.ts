import { useState, useEffect, useCallback } from 'react';
import { Alert, Share, Linking } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { iaService } from '../../services/iaService';
import { carritoService } from '../../services/carritoService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { recomendacionSegura, tituloDePlan } from '../../utils/planes';
import { resumenDeHoy } from '../../services/planDiarioService';
import type { ResumenHoy } from '../../services/planDiarioService';

// Definir tipos para las recomendaciones
interface SuplementoSugerido {
  nombre: string;
  precio: number;
  descripcion?: string;
  notas?: string | null;
  condiciones?: string[];
  wooCommerceId?: number | null;
}

interface Recomendacion {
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
}

export default function useRecipeResult(route: any, navigation: any) {
  const datosPrevios = route.params?.datosPrevios || {};
  // Plan abierto desde "Mi plan": se muestra lo guardado, sin volver a llamar a la IA
  const planGuardado = route.params?.planGuardado || null;
  const esPlanGuardado = !!planGuardado?.recomendacion;
  const [activeTab, setActiveTab] = useState('Infusiones');
  const [doubtText, setDoubtText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [respuestaDuda, setRespuestaDuda] = useState<string | null>(null);
  const [reporte, setReporte] = useState<{ tipo: 'recomendacion' | 'chat'; contenido: string } | null>(null);
  const [recomendacion, setRecomendacion] = useState<Recomendacion | null>(() =>
    esPlanGuardado ? (recomendacionSegura(planGuardado.recomendacion) as Recomendacion) : null
  );
  const [isGenerating, setIsGenerating] = useState(!esPlanGuardado);
  const [guardadoEnPlan, setGuardadoEnPlan] = useState(false);
  const [expandedSuplemento, setExpandedSuplemento] = useState<string | null>(null);
  const [seleccionados, setSeleccionados] = useState<Set<string>>(new Set());
  const [isBuying, setIsBuying] = useState(false);
  // Plan diario: id del plan guardado en "Mi plan" y el plan que el paciente sigue hoy (si hay)
  const [planIdNuevo, setPlanIdNuevo] = useState<string | null>(null);
  const [planHoy, setPlanHoy] = useState<ResumenHoy | null>(null);
  const planId: string | null = esPlanGuardado ? planGuardado.id || null : planIdNuevo;
  const vieneDeHoy = !!route.params?.desdeHoy;

  const tabs = ['Alimentación', 'Ejercicios', 'Infusiones', 'Descanso', 'Suplementos'];

  useFocusEffect(
    useCallback(() => {
      if (vieneDeHoy) return;
      resumenDeHoy().then(setPlanHoy).catch(() => setPlanHoy(null));
    }, [vieneDeHoy])
  );

  // 📥 Generar recomendación al cargar la pantalla (un plan guardado ya viene listo)
  useEffect(() => {
    if (!esPlanGuardado) generarRecomendacion();
  }, []);

  // ✅ Cuando llega la recomendación, todos los suplementos empiezan seleccionados
  useEffect(() => {
    if (recomendacion?.suplementosSugeridos) {
      setSeleccionados(new Set(recomendacion.suplementosSugeridos.map(s => s.nombre)));
    }
  }, [recomendacion?.suplementosSugeridos]);

  const generarRecomendacion = async () => {
    setIsGenerating(true);
    setGuardadoEnPlan(false);
    setPlanIdNuevo(null);

    try {
      // Preparar datos para el backend
      const datosParaBackend = {
        pacienteId: datosPrevios.pacienteId || null,
        diagnostico: datosPrevios.diagnosticos || [],
        otrosDiagnosticos: datosPrevios.otros || '',
        sintomas: datosPrevios.sintomas || [],
        otrosSintomas: datosPrevios.otrosSintomas || '',
        habitos: datosPrevios.habitos || {},
        saludMental: datosPrevios.saludMental || {},
        laboratorios: datosPrevios.laboratorios || {},
        tieneLaboratorios: datosPrevios.tieneLaboratorios || false,
        edad: datosPrevios.edad || null,
        genero: datosPrevios.genero || null,
        peso: datosPrevios.peso || null,
        altura: datosPrevios.altura || null,
        alergias: datosPrevios.alergias || null,
        medicamentos: datosPrevios.medicamentos || null,
      };


      const resultado = await iaService.generarRecomendacion(datosParaBackend);

      if (resultado.success && resultado.data) {
        setRecomendacion(resultado.data);
        // El servidor la guardó en "Mi plan"
        setGuardadoEnPlan(!!resultado.planId);
        setPlanIdNuevo(resultado.planId || null);
      } else {
        throw new Error(resultado.message || 'Error al generar recomendación');
      }

    } catch (error: any) {
      console.error('❌ Error al generar recomendación:', error);

      // Usar recomendación de fallback
      setRecomendacion({
        alimentacion: {
          manana: 'Té de jengibre y cúrcuma. Avena con canela y frutas',
          tarde: 'Infusión de manzanilla. Frutas frescas de temporada',
          noche: 'Magnesio suplemento natural. Cena ligera y temprana',
          consejos: [
            'Mantener una dieta balanceada rica en vegetales',
            'Beber al menos 2 litros de agua al día',
            'Evitar alimentos procesados y azúcares refinados'
          ]
        },
        ejercicios: {
          tipo: 'CARDIO',
          duracion: '30 minutos',
          frecuencia: '5 veces por semana',
          descripcion: 'Caminata diaria al aire libre o ejercicio moderado'
        },
        remedios: {
          nombre: 'Té de jengibre y canela',
          ingredientes: ['Jengibre fresco', 'Canela en rama', 'Agua', 'Miel'],
          preparacion: 'Hervir el agua con jengibre y canela por 10 minutos. Colar y endulzar con miel.',
          dosis: '1 taza al día, preferiblemente en la mañana',
          contraindicaciones: 'Consultar con su médico si está embarazada o toma anticoagulantes'
        },
        descanso: {
          horas: '7-8 horas',
          horario: '22:30 - 06:30',
          consejos: [
            'Evitar pantallas (teléfono, TV) 1 hora antes de dormir',
            'Mantener la habitación oscura y fresca',
            'Establecer una rutina de sueño regular'
          ],
          posicion: 'Boca arriba con una almohada pequeña bajo las rodillas'
        },
        notas: 'Recomendación general basada en los datos proporcionados. Consulte siempre a su médico.',
        suplementosSugeridos: []
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // 📤 Enviar duda al chat
  const enviarDuda = async () => {
    if (!doubtText.trim()) {
      Alert.alert('Aviso', 'Por favor, escribe tu duda.');
      return;
    }

    setIsLoading(true);

    try {
      const respuesta = await iaService.enviarDuda(
        doubtText.trim(),
        {
          diagnostico: datosPrevios.diagnosticos || [],
          sintomas: datosPrevios.sintomas || [],
          recomendacion: recomendacion
        }
      );

      const textoRespuesta = respuesta.data?.respuesta;
      if (textoRespuesta) {
        setRespuestaDuda(textoRespuesta);
      } else {
        Alert.alert(
          'Sin respuesta',
          'No pudimos obtener una respuesta en este momento. Intenta de nuevo en unos minutos. Si necesitas una consulta, agenda una cita con el equipo de NaturMD.'
        );
      }

      setDoubtText('');

    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo enviar tu duda.');
    } finally {
      setIsLoading(false);
    }
  };

  // 📥 Compartir recomendación
  const compartirRecomendacion = async () => {
    if (!recomendacion) return;

    const suplementosTexto = recomendacion.suplementosSugeridos && recomendacion.suplementosSugeridos.length > 0
      ? `\n\n🧴 **PRODUCTOS DE BIENESTAR SUGERIDOS**\n${recomendacion.suplementosSugeridos.map(s => `- ${s.nombre} ($${s.precio.toFixed(2)})`).join('\n')}`
      : '';

    const mensaje = `
🌿 **Recomendación Natural - NaturMD** 🌿

🍎 **ALIMENTACIÓN**
Mañana: ${recomendacion.alimentacion.manana}
${recomendacion.alimentacion.tarde ? `Tarde: ${recomendacion.alimentacion.tarde}\n` : ''}Noche: ${recomendacion.alimentacion.noche}
Consejos: ${recomendacion.alimentacion.consejos.join(', ')}

🏃 **EJERCICIOS**
${recomendacion.ejercicios.descripcion}
Duración: ${recomendacion.ejercicios.duracion}
Frecuencia: ${recomendacion.ejercicios.frecuencia}

🌿 **INFUSIONES**
${recomendacion.remedios.nombre}
Dosis: ${recomendacion.remedios.dosis}
Preparación: ${recomendacion.remedios.preparacion}

💤 **DESCANSO**
${recomendacion.descanso.horas} - ${recomendacion.descanso.horario}
Consejos: ${recomendacion.descanso.consejos.join(', ')}
${suplementosTexto}

📝 ${recomendacion.notas}

Información general de bienestar generada con IA. No reemplaza la consulta con un profesional de la salud.
    `;

    try {
      await Share.share({
        message: mensaje,
        title: 'Mi Recomendación Natural',
      });
    } catch (error) {
      console.error('Error al compartir:', error);
    }
  };

  // 🔄 Regenerar recomendación
  const regenerarRecomendacion = () => {
    Alert.alert(
      'Regenerar Recomendación',
      '¿Deseas generar una nueva recomendación con los mismos datos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Regenerar', onPress: generarRecomendacion }
      ]
    );
  };

  // 🏠 Ir a Home
  const goHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  // 📅 Seguir esta recomendación día a día (pantalla para elegir horarios)
  const empezarPlan = () => {
    if (!recomendacion) return;
    const diagnosticos = [...(datosPrevios.diagnosticos || []), datosPrevios.otros].filter(
      (d: any) => typeof d === 'string' && d.trim()
    );
    navigation.navigate('EmpezarPlan', {
      recomendacion,
      planId,
      titulo: tituloDePlan(diagnosticos),
      fechaPlan: esPlanGuardado ? planGuardado.fecha || null : null,
      datosPrevios: { diagnosticos: datosPrevios.diagnosticos || [], sintomas: datosPrevios.sintomas || [] },
    });
  };
  const esElPlanEnCurso = !!planHoy && !!planId && planHoy.planId === planId;

  const toggleSuplemento = (nombre: string) => {
    setExpandedSuplemento(expandedSuplemento === nombre ? null : nombre);
  };

  // ✅ Marcar/desmarcar un suplemento para la compra
  const toggleSeleccion = (nombre: string) => {
    setSeleccionados(prev => {
      const nuevo = new Set(prev);
      if (nuevo.has(nombre)) {
        nuevo.delete(nombre);
      } else {
        nuevo.add(nombre);
      }
      return nuevo;
    });
  };

  // 🛒 Crear la orden con los suplementos seleccionados y abrir la página de pago
  const comprarSuplementos = async () => {
    const suplementos = recomendacion?.suplementosSugeridos || [];
    const elegidos = suplementos.filter(s => seleccionados.has(s.nombre));

    if (elegidos.length === 0) {
      Alert.alert('Sin productos', 'Selecciona al menos un producto para comprar.');
      return;
    }

    const sinId = elegidos.filter(s => !s.wooCommerceId);
    if (sinId.length === elegidos.length) {
      Alert.alert(
        'No disponible por ahora',
        'Estos productos todavía no están sincronizados con la tienda. Intenta de nuevo más tarde.'
      );
      return;
    }

    setIsBuying(true);
    try {
      let paciente: any = {};
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        paciente = { nombre: user.nombre, email: user.email };
      }

      const productosParaOrden = elegidos
        .filter(s => s.wooCommerceId)
        .map(s => ({ wooCommerceId: s.wooCommerceId, cantidad: 1 }));

      const resultado = await carritoService.crearOrden(productosParaOrden, paciente);

      if (resultado.success && resultado.data?.urlPago) {
        Linking.openURL(resultado.data.urlPago);
      } else {
        Alert.alert('Error', resultado.message || 'No se pudo crear la orden.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo conectar con la tienda.');
    } finally {
      setIsBuying(false);
    }
  };

  // 📊 Renderizar contenido según pestaña activa

  return { datosPrevios, planGuardado, esPlanGuardado, activeTab, setActiveTab, doubtText, setDoubtText, isLoading, respuestaDuda, reporte, setReporte, recomendacion, setRecomendacion, isGenerating, guardadoEnPlan, expandedSuplemento, seleccionados, isBuying, planIdNuevo, planHoy, planId, vieneDeHoy, tabs, generarRecomendacion, enviarDuda, compartirRecomendacion, regenerarRecomendacion, goHome, empezarPlan, esElPlanEnCurso, toggleSuplemento, toggleSeleccion, comprarSuplementos };
}

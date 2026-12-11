import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BarraInferior from '../../components/BarraInferior';
import AgendarCita from '../../components/AgendarCita';
import {
  alarmasExactasConfigurables,
  recordatoriosDisponibles,
} from '../../services/recordatoriosService';
import {
  conAnimo,
  conTareaMarcada,
  cuandoEs,
  diaDelPlan,
  etapaDelPlan,
  formatearHora,
  motivoDeCita,
  proximoAviso,
  registroDe,
  resumenDelPlan,
  tareasDelDia,
} from '../../utils/planDiario';
import type { Animo, ResultadoFinal, Tarea } from '../../utils/planDiario';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './HoyScreen.styles';
import useHoy from './useHoy';

const ANIMOS: { valor: Animo; emoji: string; texto: string }[] = [
  { valor: 'mejor', emoji: '🙂', texto: 'Mejor' },
  { valor: 'igual', emoji: '😐', texto: 'Igual' },
  { valor: 'peor', emoji: '🙁', texto: 'Peor' },
];

const RESPUESTAS: Record<Animo, string> = {
  mejor: '¡Qué bien! Siga con su plan.',
  igual: 'Gracias por contarnos. Siga con su plan: los cambios de hábitos suelen notarse con los días.',
  peor: 'Gracias por contarnos.',
};

const CIERRES: { valor: ResultadoFinal; texto: string }[] = [
  { valor: 'bien', texto: 'Mucho mejor' },
  { valor: 'poco', texto: 'Un poco mejor' },
  { valor: 'igual', texto: 'Igual o peor' },
];

const ICONOS: Record<Tarea['tipo'], keyof typeof Ionicons.glyphMap> = {
  remedio: 'leaf-outline',
  alimentacion: 'nutrition-outline',
  ejercicio: 'walk-outline',
  descanso: 'moon-outline',
};

const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function fechaLarga(d: Date) {
  return `${DIAS_SEMANA[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

export default function HoyScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const hoyPlan = useHoy(navigation);
  const { plan, cargando, hoy, permiso, cierre, aplicar, irA, verPlanCompleto, cambiarRecordatorios, probarAviso, explicarAlarmas, dejarPlan, terminar, repetir } = hoyPlan;

  const encabezado = (subtitulo?: string) => (
    <View style={styles.encabezado}>
      {navigation.canGoBack() && (
        <TouchableOpacity
          style={styles.botonAtras}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={26} color={pal.textoMedio} />
        </TouchableOpacity>
      )}
      <Text style={styles.titulo}>HOY</Text>
      <Text style={styles.fecha}>{fechaLarga(new Date())}</Text>
      {!!subtitulo && <Text style={styles.subtitulo}>{subtitulo}</Text>}
    </View>
  );

  const botonPrincipal = (texto: string, onPress: () => void) => (
    <TouchableOpacity style={styles.botonPrincipal} onPress={onPress} accessibilityRole="button">
      <Text style={styles.botonPrincipalTexto}>{texto}</Text>
    </TouchableOpacity>
  );

  const botonSecundario = (texto: string, onPress: () => void) => (
    <TouchableOpacity style={styles.botonSecundario} onPress={onPress} accessibilityRole="button">
      <Text style={styles.botonSecundarioTexto}>{texto}</Text>
    </TouchableOpacity>
  );

  const pantalla = (contenido: React.ReactNode) => (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.cuerpo}>{contenido}</View>
      <BarraInferior actual="plan" navigation={navigation} />
    </SafeAreaView>
  );

  if (cargando) {
    return pantalla(
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#7EBAE4" />
      </View>
    );
  }

  // Respuesta al cierre del plan
  if (cierre) {
    const r = cierre.resultado;
    return pantalla(
      <ScrollView contentContainerStyle={styles.contenido}>
        {encabezado(cierre.plan.titulo)}
        <View style={[styles.tarjeta, styles.tarjetaCentro]}>
          <Text style={styles.emojiGrande}>{r === 'bien' ? '🌿' : r === 'poco' ? '👍' : '🤝'}</Text>
          <Text style={styles.cierreTitulo}>
            {r === 'bien' ? '¡Nos alegra mucho!' : r === 'poco' ? 'Va por buen camino' : 'Gracias por contarnos'}
          </Text>
          <Text style={styles.cierreTexto}>
            {r === 'bien'
              ? 'Siga con los hábitos que le funcionaron. Cuando quiera, puede hacer una nueva consulta.'
              : r === 'poco'
              ? 'Puede repetir este plan o hacer una nueva consulta para ajustar sus recomendaciones.'
              : 'Su caso merece una revisión más de cerca.'}
          </Text>
          {r === 'igual' && (
            <AgendarCita
              motivo="fin"
              titulo={cierre.plan.titulo}
              dia={cierre.plan.dias}
              dias={cierre.plan.dias}
              telefono={cierre.plan.telefonoCitas}
            />
          )}
          {r === 'poco' && botonPrincipal('REPETIR ESTE PLAN', repetir)}
          {r === 'bien'
            ? botonPrincipal('HACER UNA NUEVA CONSULTA', () => irA('Consultations'))
            : botonSecundario('Hacer una nueva consulta', () => irA('Consultations'))}
          {botonSecundario('Ver Mi plan', () => irA('MiPlan'))}
        </View>
      </ScrollView>
    );
  }

  const etapa = etapaDelPlan(plan, hoy);

  if (!plan || etapa === 'cerrado') {
    return pantalla(
      <ScrollView contentContainerStyle={styles.contenido}>
        {encabezado()}
        <View style={styles.vacio}>
          <Ionicons name="calendar-outline" size={52} color="#7EBAE4" />
          <Text style={styles.vacioTitulo}>No tiene un plan en curso</Text>
          <Text style={styles.textoCentro}>
            Abra una de sus recomendaciones en Mi plan y toque "Empezar mi plan" para seguirla día a día.
          </Text>
          {botonPrincipal('IR A MI PLAN', () => irA('MiPlan'))}
        </View>
      </ScrollView>
    );
  }

  const resumen = resumenDelPlan(plan, hoy);

  // Terminó: resumen y "¿Cómo le fue?"
  if (etapa === 'por_cerrar') {
    return pantalla(
      <ScrollView contentContainerStyle={styles.contenido}>
        {encabezado(plan.titulo)}
        <View style={[styles.tarjeta, styles.tarjetaCentro]}>
          <Text style={styles.emojiGrande}>🎉</Text>
          <Text style={styles.cierreTitulo}>Terminó su plan de {plan.dias} días</Text>
          <View style={styles.listaResumen}>
            <Text style={styles.resumenLinea}>
              • Registró {resumen.diasConRegistro} de {plan.dias} días
            </Text>
            {resumen.tomasTotales > 0 && (
              <Text style={styles.resumenLinea}>
                • Marcó {resumen.tomasHechas} de {resumen.tomasTotales} tomas del remedio
              </Text>
            )}
            {resumen.animos.mejor > 0 && (
              <Text style={styles.resumenLinea}>
                • Se sintió mejor {resumen.animos.mejor} {resumen.animos.mejor === 1 ? 'día' : 'días'}
              </Text>
            )}
          </View>
          <Text style={styles.pregunta}>¿Cómo se siente ahora, comparado con antes de empezar?</Text>
          {CIERRES.map((c) => (
            <TouchableOpacity
              key={c.valor}
              style={styles.opcionCierre}
              onPress={() => terminar(c.valor)}
              accessibilityRole="button"
            >
              <Text style={styles.opcionCierreTexto}>{c.texto}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.enlace} onPress={verPlanCompleto} accessibilityRole="button">
          <Text style={styles.enlaceTexto}>Ver mi plan completo</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // En curso o por empezar
  const porEmpezar = etapa === 'por_empezar';
  const dia = diaDelPlan(plan, hoy);
  const tareas = tareasDelDia(plan);
  const registro = registroDe(plan, hoy);
  const hechas = tareas.filter((t) => registro.hechas.includes(t.id)).length;
  const motivo = porEmpezar ? null : motivoDeCita(plan, hoy);
  const avisosBloqueados = recordatoriosDisponibles && plan.recordatorios && !permiso;
  const siguiente = recordatoriosDisponibles && plan.recordatorios && permiso ? proximoAviso(plan) : null;

  return pantalla(
    <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
      {encabezado(plan.titulo)}

      {/* Avance */}
      <View style={styles.tarjeta}>
        {porEmpezar ? (
          <>
            <Text style={styles.diaGrande}>Empieza mañana</Text>
            <Text style={styles.textoChico}>
              Su plan dura {plan.dias} días. Mañana podrá marcar sus tareas.
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.diaGrande}>
              Día {dia} <Text style={styles.diaDe}>de {plan.dias}</Text>
            </Text>
            <View style={styles.barra}>
              <View style={[styles.barraRelleno, { width: `${Math.round((dia / plan.dias) * 100)}%` }]} />
            </View>
            <View
              style={styles.puntos}
              accessible
              accessibilityLabel={`Registró ${resumen.diasConRegistro} de ${resumen.transcurridos} días`}
            >
              {resumen.dias.map((d, i) => {
                const pasado = d.fecha < hoy;
                const esHoy = d.fecha === hoy;
                return (
                  <View
                    key={d.fecha}
                    style={[
                      styles.punto,
                      (pasado || esHoy) && d.registrado && styles.puntoRegistrado,
                      pasado && !d.registrado && styles.puntoSinRegistro,
                      esHoy && styles.puntoHoy,
                    ]}
                  >
                    <Text style={[styles.puntoNumero, (pasado || esHoy) && d.registrado && styles.puntoNumeroRegistrado]}>
                      {i + 1}
                    </Text>
                  </View>
                );
              })}
            </View>
            <Text style={styles.textoChico}>
              Registró {resumen.diasConRegistro} de {resumen.transcurridos} {resumen.transcurridos === 1 ? 'día' : 'días'}
            </Text>
          </>
        )}
      </View>

      {/* Tareas de hoy */}
      <View style={styles.tarjeta}>
        <View style={styles.filaTitulo}>
          <Text style={styles.seccion}>{porEmpezar ? 'SUS TAREAS DE CADA DÍA' : 'SUS TAREAS DE HOY'}</Text>
          {!porEmpezar && tareas.length > 0 && (
            <Text style={styles.contador}>
              {hechas} de {tareas.length}
            </Text>
          )}
        </View>
        {tareas.map((t) => {
          const hecha = registro.hechas.includes(t.id);
          return (
            <TouchableOpacity
              key={t.id}
              style={styles.tarea}
              onPress={() => aplicar((p) => conTareaMarcada(p, hoy, t.id, !hecha))}
              disabled={porEmpezar}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: hecha, disabled: porEmpezar }}
              accessibilityLabel={`${t.hora ? formatearHora(t.hora) + ', ' : ''}${t.titulo}`}
            >
              <Ionicons
                name={hecha ? 'checkmark-circle' : 'ellipse-outline'}
                size={30}
                color={hecha ? pal.exitoTexto : porEmpezar ? '#D1D5DB' : pal.textoTenue}
              />
              <View style={styles.tareaTextos}>
                <View style={styles.tareaFilaTitulo}>
                  <Ionicons name={ICONOS[t.tipo]} size={16} color={pal.enlace} />
                  {!!t.hora && <Text style={styles.tareaHora}>{formatearHora(t.hora)}</Text>}
                  <Text style={[styles.tareaTitulo, hecha && styles.tareaHecha]} numberOfLines={2}>
                    {t.titulo}
                  </Text>
                </View>
                {!!t.detalle && (
                  <Text style={styles.tareaDetalle} numberOfLines={2}>
                    {t.detalle}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
        {!porEmpezar && tareas.length > 0 && hechas === tareas.length && (
          <Text style={styles.felicitacion}>¡Completó todas sus tareas de hoy! 🌿</Text>
        )}
      </View>

      {/* ¿Cómo se siente hoy? */}
      {!porEmpezar && (
        <View style={styles.tarjeta}>
          <Text style={styles.seccion}>¿CÓMO SE SIENTE HOY?</Text>
          <View style={styles.filaAnimo}>
            {ANIMOS.map((a) => {
              const activo = registro.animo === a.valor;
              return (
                <TouchableOpacity
                  key={a.valor}
                  style={[styles.botonAnimo, activo && styles.botonAnimoActivo]}
                  onPress={() => aplicar((p) => conAnimo(p, hoy, a.valor), 0)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: activo }}
                  accessibilityLabel={a.texto}
                >
                  <Text style={styles.animoEmoji}>{a.emoji}</Text>
                  <Text style={[styles.animoTexto, activo && styles.animoTextoActivo]}>{a.texto}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {!!registro.animo && <Text style={styles.respuesta}>{RESPUESTAS[registro.animo]}</Text>}
          {motivo && (
            <AgendarCita
              motivo={motivo}
              titulo={plan.titulo}
              dia={dia}
              dias={plan.dias}
              telefono={plan.telefonoCitas}
            />
          )}
        </View>
      )}

      {/* Opciones */}
      <View style={styles.tarjeta}>
        <TouchableOpacity style={styles.opcion} onPress={verPlanCompleto} accessibilityRole="button">
          <Ionicons name="document-text-outline" size={22} color={pal.textoMedio} />
          <Text style={styles.opcionTexto}>Ver mi plan completo</Text>
          <Ionicons name="chevron-forward" size={20} color={pal.textoTenue} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.opcion, styles.conLinea]}
          onPress={() => navigation.navigate('EmpezarPlan', { editar: true })}
          accessibilityRole="button"
        >
          <Ionicons name="time-outline" size={22} color={pal.textoMedio} />
          <Text style={styles.opcionTexto}>Cambiar horarios</Text>
          <Ionicons name="chevron-forward" size={20} color={pal.textoTenue} />
        </TouchableOpacity>
        {recordatoriosDisponibles && (
          <View style={[styles.opcion, styles.conLinea]}>
            <Ionicons name="notifications-outline" size={22} color={pal.textoMedio} />
            <Text style={styles.opcionTexto}>Recordatorios</Text>
            <Switch
              value={plan.recordatorios && permiso}
              onValueChange={cambiarRecordatorios}
              trackColor={{ false: '#D1D5DB', true: '#7EBAE4' }}
              thumbColor={plan.recordatorios && permiso ? pal.enlace : '#F4F4F5'}
              accessibilityLabel="Recordatorios"
            />
          </View>
        )}
        {!!siguiente && <Text style={styles.proximo}>Próximo aviso: {cuandoEs(siguiente.fecha)}</Text>}
        {recordatoriosDisponibles && alarmasExactasConfigurables && plan.recordatorios && (
          <TouchableOpacity style={[styles.opcion, styles.conLinea]} onPress={explicarAlarmas} accessibilityRole="button">
            <Ionicons name="alarm-outline" size={22} color={pal.textoMedio} />
            <Text style={styles.opcionTexto}>Avisos a la hora exacta</Text>
            <Ionicons name="chevron-forward" size={20} color={pal.textoTenue} />
          </TouchableOpacity>
        )}
        {recordatoriosDisponibles && (
          <TouchableOpacity style={[styles.opcion, styles.conLinea]} onPress={probarAviso} accessibilityRole="button">
            <Ionicons name="notifications-circle-outline" size={22} color={pal.textoMedio} />
            <Text style={styles.opcionTexto}>Probar un aviso</Text>
            <Ionicons name="chevron-forward" size={20} color={pal.textoTenue} />
          </TouchableOpacity>
        )}
        {avisosBloqueados && (
          <TouchableOpacity onPress={() => Linking.openSettings()} accessibilityRole="link">
            <Text style={styles.avisoBloqueado}>
              Los avisos están bloqueados en los ajustes del teléfono. <Text style={styles.enlaceTexto}>Abrir ajustes</Text>
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.opcion, styles.conLinea]} onPress={dejarPlan} accessibilityRole="button">
          <Ionicons name="close-circle-outline" size={22} color={pal.peligro} />
          <Text style={[styles.opcionTexto, styles.peligro]}>Dejar este plan</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.aviso}>
        Información general de bienestar de NaturMD. No reemplaza la consulta con un
        profesional de la salud.
      </Text>
    </ScrollView>
  );
}

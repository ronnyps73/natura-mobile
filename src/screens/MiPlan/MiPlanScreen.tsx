import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BarraInferior from '../../components/BarraInferior';
import { formatearFecha, tituloDePlan } from '../../utils/planes';
import { textoDeResumen } from '../../services/planDiarioService';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './MiPlanScreen.styles';
import useMiPlan, { type ResumenPlan } from './useMiPlan';

export default function MiPlanScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const miPlan = useMiPlan(navigation);
  const { planes, cargando, refrescando, error, abriendo, eliminando, planHoy, cargar, abrirPlan, eliminar, confirmarEliminar } = miPlan;

  const renderPlan = ({ item }: { item: ResumenPlan }) => {
    const detalles = [
      item.sintomas ? `${item.sintomas} ${item.sintomas === 1 ? 'síntoma' : 'síntomas'}` : null,
      item.habitos ? `${item.habitos} ${item.habitos === 1 ? 'hábito' : 'hábitos'}` : null,
    ].filter(Boolean) as string[];
    const vistaPrevia = [
      item.remedio ? `Infusión: ${item.remedio}` : null,
      item.ejercicio ? `Ejercicio: ${item.ejercicio}` : null,
    ].filter(Boolean).join(' · ');

    const borrando = eliminando === item.id;

    return (
      <TouchableOpacity
        style={[styles.tarjeta, borrando && styles.tarjetaBorrando]}
        onPress={() => abrirPlan(item)}
        disabled={borrando}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={`Plan del ${formatearFecha(item.fecha)}: ${tituloDePlan(item.diagnosticos)}`}
      >
        <View style={styles.tarjetaTextos}>
          <View style={styles.filaFecha}>
            <Ionicons name="calendar-outline" size={15} color={pal.enlace} />
            <Text style={styles.fecha}>{formatearFecha(item.fecha)}</Text>
            {!!planHoy?.planId && planHoy.planId === item.id && (
              <View style={styles.chipEnCurso}><Text style={styles.chipEnCursoTexto}>En curso</Text></View>
            )}
            <View style={styles.espacio} />
            <TouchableOpacity
              style={styles.botonEliminar}
              onPress={() => confirmarEliminar(item)}
              disabled={!!eliminando}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={`Eliminar evaluación del ${formatearFecha(item.fecha)}`}
            >
              {borrando ? (
                <ActivityIndicator size="small" color={pal.peligro} />
              ) : (
                <Ionicons name="trash-outline" size={20} color={pal.textoTenue} />
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.tituloPlan} numberOfLines={2}>{tituloDePlan(item.diagnosticos)}</Text>
          {detalles.length > 0 && (
            <View style={styles.filaChips}>
              {detalles.map((d) => (
                <View key={d} style={styles.chip}><Text style={styles.chipTexto}>{d}</Text></View>
              ))}
            </View>
          )}
          {!!vistaPrevia && <Text style={styles.vistaPrevia} numberOfLines={2}>{vistaPrevia}</Text>}
        </View>
        {abriendo === item.id ? (
          <ActivityIndicator color="#7EBAE4" />
        ) : (
          <Ionicons name="chevron-forward" size={24} color={pal.textoTenue} />
        )}
      </TouchableOpacity>
    );
  };

  const encabezado = (
    <View style={styles.encabezado}>
      <Text style={styles.titulo}>MI PLAN</Text>
      <Text style={styles.subtitulo}>Sus recomendaciones generadas con IA y la evaluación de cada una.</Text>
      {planHoy && (
        <TouchableOpacity
          style={styles.tarjetaHoy}
          onPress={() => navigation.navigate('Hoy')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Plan en curso: ${planHoy.titulo}. ${textoDeResumen(planHoy)}`}
        >
          <Ionicons name="today-outline" size={28} color={pal.enlace} />
          <View style={styles.tarjetaHoyTextos}>
            <Text style={styles.hoyEtiqueta} numberOfLines={2}>PLAN EN CURSO · {planHoy.titulo.toUpperCase()}</Text>
            <Text style={styles.hoyDetalle}>{textoDeResumen(planHoy)}</Text>
          </View>
          <Text style={styles.hoyAccion}>Hoy ›</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  let contenido;
  if (cargando) {
    contenido = (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#7EBAE4" />
        <Text style={styles.textoCentro}>Cargando su plan...</Text>
      </View>
    );
  } else if (error) {
    const sesion = miPlan.errorDeSesion;
    contenido = (
      <View style={styles.centro}>
        <Ionicons name={sesion ? 'lock-closed-outline' : 'cloud-offline-outline'} size={48} color={pal.textoTenue} />
        <Text style={styles.textoCentro}>
          {sesion ? 'Su sesión venció. Vuelva a iniciar sesión para ver su plan.' : 'No se pudo cargar su plan. Revise su conexión.'}
        </Text>
        <TouchableOpacity
          style={styles.botonPrincipal}
          onPress={() => (sesion ? navigation.navigate('Login', undefined, { pop: true }) : cargar())}
        >
          <Text style={styles.botonPrincipalTexto}>{sesion ? 'INICIAR SESIÓN' : 'REINTENTAR'}</Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    contenido = (
      <FlatList
        data={planes}
        keyExtractor={(p) => p.id}
        renderItem={renderPlan}
        contentContainerStyle={styles.lista}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => cargar(true)} colors={['#7EBAE4']} />}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Ionicons name="clipboard-outline" size={52} color="#7EBAE4" />
            <Text style={styles.vacioTitulo}>Todavía no tiene planes guardados</Text>
            <Text style={styles.textoCentro}>
              Cuando termine una consulta, su recomendación queda guardada aquí para que la vea cuando quiera.
            </Text>
            <TouchableOpacity
              style={styles.botonPrincipal}
              onPress={() => navigation.navigate('Consultations', undefined, { pop: true })}
            >
              <Text style={styles.botonPrincipalTexto}>INICIAR UNA CONSULTA</Text>
            </TouchableOpacity>
          </View>
        }
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {encabezado}
      <View style={styles.cuerpo}>{contenido}</View>
      <BarraInferior actual="plan" navigation={navigation} />
    </SafeAreaView>
  );
}

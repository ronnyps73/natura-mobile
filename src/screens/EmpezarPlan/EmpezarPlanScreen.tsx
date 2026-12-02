import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SelectorHora from '../../components/SelectorHora';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './EmpezarPlanScreen.styles';
import useEmpezarPlan from './useEmpezarPlan';

export default function EmpezarPlanScreen({ route }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const plan = useEmpezarPlan(route);

  if (plan.cargando) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#7EBAE4" />
        </View>
      </SafeAreaView>
    );
  }

  if (plan.editar && !plan.vigente) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centro}>
          <Text style={styles.textoCentro}>Este plan ya terminó.</Text>
          <TouchableOpacity style={styles.botonPrincipal} onPress={plan.goBack}>
            <Text style={styles.botonPrincipalTexto}>VOLVER</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.barraSuperior}>
        <TouchableOpacity
          style={styles.botonAtras}
          onPress={plan.goBack}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={26} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>{plan.editar ? 'CAMBIAR HORARIOS' : 'EMPEZAR MI PLAN'}</Text>
        {!!plan.titulo && <Text style={styles.subtitulo}>{plan.titulo}</Text>}
        {!plan.editar && (
          <Text style={styles.explicacion}>
            Le acompañamos día a día: le recordamos sus tomas y cada día le preguntamos cómo se siente.
          </Text>
        )}

        {plan.remedio && (
          <View style={styles.tarjeta}>
            <Text style={styles.seccion}>SU INFUSIÓN</Text>
            <Text style={styles.remedioNombre}>{plan.remedio.nombre}</Text>
            {!!plan.remedio.dosis && <Text style={styles.remedioDosis}>{plan.remedio.dosis}</Text>}
            <Text style={styles.pregunta}>¿A qué hora lo toma?</Text>
            {plan.horasTomas.map((hora, indice) => (
              <SelectorHora
                key={indice}
                etiqueta={plan.horasTomas.length > 1 ? `${indice + 1}.ª toma` : 'Toma'}
                hora={hora}
                onCambiar={(nuevaHora) => plan.cambiarToma(indice, nuevaHora)}
                onQuitar={() => plan.quitarToma(indice)}
              />
            ))}
            {plan.horasTomas.length === 0 && (
              <Text style={styles.nota}>Sin aviso para la infusión. Lo verá igual en sus tareas de cada día.</Text>
            )}
            {plan.puedeAgregarToma && (
              <TouchableOpacity style={styles.agregar} onPress={plan.agregarToma} accessibilityRole="button">
                <Ionicons name="add-circle-outline" size={20} color={pal.enlace} />
                <Text style={styles.agregarTexto}>
                  {plan.horasTomas.length ? 'Agregar otra toma' : 'Agregar una toma'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.tarjeta}>
          <Text style={styles.seccion}>CHEQUEO DEL DÍA</Text>
          <Text style={styles.texto}>Cada día le preguntamos cómo se siente. Le toma 10 segundos.</Text>
          <SelectorHora etiqueta="Hora" hora={plan.horaChequeo} onCambiar={plan.setHoraChequeo} />
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.seccion}>DURACIÓN</Text>
          <View style={styles.filaChips}>
            {plan.opcionesDuracion.map((dias) => {
              const activo = plan.dias === dias;
              return (
                <TouchableOpacity
                  key={dias}
                  style={[styles.chip, activo && styles.chipActivo]}
                  onPress={() => plan.setDias(dias)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: activo }}
                >
                  <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{dias} días</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.nota}>
            {plan.editar ? '' : `Para su plan le sugerimos ${plan.diasSugeridos} días. `}
            Al terminar le preguntamos cómo le fue y vemos juntos su avance.
          </Text>
        </View>

        {!plan.editar && (
          <View style={styles.tarjeta}>
            <Text style={styles.seccion}>EMPIEZA</Text>
            <View style={styles.filaChips}>
              {[
                { valor: true, texto: 'Hoy' },
                { valor: false, texto: 'Mañana' },
              ].map((opcion) => {
                const activo = plan.empiezaHoy === opcion.valor;
                return (
                  <TouchableOpacity
                    key={opcion.texto}
                    style={[styles.chip, styles.chipAncho, activo && styles.chipActivo]}
                    onPress={() => plan.setEmpiezaHoy(opcion.valor)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activo }}
                  >
                    <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{opcion.texto}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.tarjeta}>
          <Text style={styles.seccion}>RECORDATORIOS</Text>
          {plan.recordatoriosDisponibles ? (
            <>
              <View style={styles.filaSwitch}>
                <Text style={styles.switchTexto}>Avisos en este teléfono</Text>
                <Switch
                  value={plan.recordatorios}
                  onValueChange={plan.setRecordatorios}
                  trackColor={{ false: '#D1D5DB', true: '#7EBAE4' }}
                  thumbColor={plan.recordatorios ? pal.enlace : '#F4F4F5'}
                  accessibilityLabel="Avisos en este teléfono"
                />
              </View>
              <Text style={styles.nota}>
                {plan.recordatorios
                  ? `Recibirá como máximo ${plan.avisosPorDia} ${plan.avisosPorDia === 1 ? 'aviso' : 'avisos'} al día. Puede cambiar los horarios o apagarlos cuando quiera.`
                  : 'Sin avisos: entre a NaturMD cada día para marcar su avance.'}
              </Text>
            </>
          ) : (
            <Text style={styles.texto}>
              En la versión web no hay avisos. Entre a NaturMD cada día para marcar su avance.
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.botonPrincipal, plan.guardando && styles.botonDesactivado]}
          onPress={plan.guardar}
          disabled={plan.guardando}
          accessibilityRole="button"
        >
          {plan.guardando
            ? <ActivityIndicator color={pal.sobreMarca} />
            : <Text style={styles.botonPrincipalTexto}>
                {plan.editar ? 'GUARDAR CAMBIOS' : 'EMPEZAR MI PLAN'}
              </Text>}
        </TouchableOpacity>

        <Text style={styles.aviso}>
          Información general de bienestar de NaturMD. No reemplaza la consulta con un
          profesional de la salud.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

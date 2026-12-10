import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraInferior from '../../components/BarraInferior';
import CuentaLinks from '../../components/CuentaLinks';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './MiDataScreen.styles';
import useMiData from './useMiData';

export default function MiDataScreen({ navigation, hideBottomBar = false }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const miData = useMiData();

  const fila = (etiqueta: string, valor: string | number | null | undefined, icono: keyof typeof Ionicons.glyphMap) => {
    const textoValor = valor === null || valor === undefined ? '' : String(valor);
    return (
      <View style={styles.fila} key={etiqueta}>
        <Ionicons name={icono} size={20} color="#7EBAE4" style={styles.filaIcono} />
        <View style={{ flex: 1 }}>
          <Text style={styles.filaEtiqueta}>{etiqueta}</Text>
          <Text style={[styles.filaValor, !textoValor && styles.filaVacia]}>{textoValor || 'Sin completar'}</Text>
        </View>
      </View>
    );
  };

  let contenido;
  if (miData.cargando) {
    contenido = (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#7EBAE4" />
        <Text style={styles.textoCentro}>Cargando sus datos...</Text>
      </View>
    );
  } else {
    contenido = (
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {miData.error ? (
          <View style={[styles.tarjeta, styles.tarjetaAviso]}>
            <Ionicons
              name='cloud-offline-outline'
              size={44}
              color={pal.textoTenue}
            />
            <Text style={styles.textoCentro}>{miData.error}</Text>
            <TouchableOpacity
              style={styles.botonPrincipal}
              onPress={ () => miData.cargar() }
            >
              <Text style={styles.botonPrincipalTexto}>REINTENTAR</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.tarjeta}>
            <View style={styles.tarjetaEncabezado}>
              <Text style={styles.tarjetaTitulo}>Mis datos</Text>
              <TouchableOpacity
                style={styles.botonEditar}
                onPress={miData.irAEditarPerfil}
                accessibilityRole="button"
              >
                <Ionicons name="create-outline" size={18} color={pal.enlace} />
                <Text style={styles.botonEditarTexto}>Editar</Text>
              </TouchableOpacity>
            </View>

            {fila('Nombre', miData.paciente.nombre, 'person-outline')}
            {fila('Correo', miData.paciente.usuario?.email, 'mail-outline')}
            {fila('Edad', miData.edad === null ? '' : `${miData.edad} años`, 'calendar-outline')}
            {fila('Género', miData.generoTexto, 'male-female-outline')}
            {fila('Peso', miData.paciente.peso ? `${miData.paciente.peso} kg` : '', 'barbell-outline')}
            {fila('Altura', miData.paciente.altura ? `${miData.paciente.altura} m` : '', 'resize-outline')}
            {fila('Alergias', miData.paciente.alergias, 'alert-circle-outline')}
            {fila('Medicamentos que toma', miData.paciente.medicamentosActuales, 'medkit-outline')}
            {fila('Enfermedades que tiene', miData.paciente.enfermedadesCronicas, 'pulse-outline')}
            <Text style={styles.nota}>Estos datos ayudan a personalizar sus recomendaciones.</Text>
          </View>
        )}

        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Apariencia</Text>
          <Text style={styles.nota}>Elija cómo se ve la app. “Automático” usa el modo de su teléfono.</Text>
          <View style={styles.filaApariencia}>
            {([
              { clave: 'sistema', texto: 'Automático', icono: 'phone-portrait-outline' },
              { clave: 'claro', texto: 'Claro', icono: 'sunny-outline' },
              { clave: 'oscuro', texto: 'Oscuro', icono: 'moon-outline' },
            ] as const).map((opcion) => {
              const activo = miData.modo === opcion.clave;
              return (
                <TouchableOpacity
                  key={opcion.clave}
                  style={[styles.opcionApariencia, activo && styles.opcionAparienciaActiva]}
                  onPress={() => miData.cambiarModo(opcion.clave)}
                  accessibilityRole="radio"
                  aria-checked={activo}
                  accessibilityLabel={`Apariencia ${opcion.texto}`}
                >
                  <Ionicons
                    name={opcion.icono}
                    size={22}
                    color={activo ? pal.enlace : pal.textoSuave}
                  />
                  <Text style={[styles.opcionAparienciaTexto, activo && styles.opcionAparienciaTextoActivo]}>
                    {opcion.texto}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Mi cuenta</Text>
          <CuentaLinks />
        </View>
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>MI DATA</Text>
        <Text style={styles.subtitulo}>Su perfil, su cuenta y la apariencia de la app.</Text>
      </View>
      <View style={styles.cuerpo}>
        {contenido}
      </View>
      {!hideBottomBar && <BarraInferior actual="data" navigation={navigation} />}
    </SafeAreaView>
  );
}

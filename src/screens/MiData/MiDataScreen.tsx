import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraInferior from '../../components/BarraInferior';
import CuentaLinks from '../../components/CuentaLinks';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './MiDataScreen.styles';
import useMiData, { type Formulario } from './useMiData';

export default function MiDataScreen({ navigation, hideBottomBar = false }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const miData = useMiData();

  const fila = (etiqueta: string, valor: string, icono: keyof typeof Ionicons.glyphMap) => (
    <View style={styles.fila} key={etiqueta}>
      <Ionicons name={icono} size={20} color="#7EBAE4" style={styles.filaIcono} />
      <View style={{ flex: 1 }}>
        <Text style={styles.filaEtiqueta}>{etiqueta}</Text>
        <Text style={[styles.filaValor, !valor && styles.filaVacia]}>{valor || 'Sin completar'}</Text>
      </View>
    </View>
  );

  const campo = (
    etiqueta: string,
    clave: keyof Formulario,
    opciones: { placeholder?: string; numerico?: boolean; multilinea?: boolean; maximo?: number } = {}
  ) => (
    <View style={styles.campo} key={clave}>
      <Text style={styles.campoEtiqueta}>{etiqueta}</Text>
      <TextInput
        style={[styles.input, opciones.multilinea && styles.inputMultilinea]}
        value={miData.formulario[clave]}
        onChangeText={(valor) => miData.cambiar(clave, valor)}
        placeholder={opciones.placeholder}
        placeholderTextColor={pal.textoTenue}
        keyboardType={opciones.numerico ? 'decimal-pad' : 'default'}
        multiline={opciones.multilinea}
        maxLength={opciones.maximo}
        editable={!miData.guardando}
      />
    </View>
  );

  let contenido;
  if (miData.cargando && !miData.editando) {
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
              name={miData.errorDeSesion ? 'lock-closed-outline' : 'cloud-offline-outline'}
              size={44}
              color={pal.textoTenue}
            />
            <Text style={styles.textoCentro}>
              {miData.errorDeSesion
                ? 'Su sesión venció. Vuelva a iniciar sesión.'
                : 'No se pudieron cargar sus datos. Revise su conexión.'}
            </Text>
            <TouchableOpacity
              style={styles.botonPrincipal}
              onPress={() => (miData.errorDeSesion ? miData.irAIniciarSesion() : miData.cargar())}
            >
              <Text style={styles.botonPrincipalTexto}>
                {miData.errorDeSesion ? 'INICIAR SESIÓN' : 'REINTENTAR'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.tarjeta}>
            <View style={styles.tarjetaEncabezado}>
              <Text style={styles.tarjetaTitulo}>Mis datos</Text>
              {!miData.editando && (
                <TouchableOpacity
                  style={styles.botonEditar}
                  onPress={() => miData.setEditando(true)}
                  accessibilityRole="button"
                >
                  <Ionicons name="create-outline" size={18} color={pal.enlace} />
                  <Text style={styles.botonEditarTexto}>Editar</Text>
                </TouchableOpacity>
              )}
            </View>

            {!miData.editando ? (
              <>
                {fila('Nombre', miData.datos.nombre, 'person-outline')}
                {fila('Correo', miData.correo, 'mail-outline')}
                {fila('Edad', miData.datos.edad ? `${miData.datos.edad} años` : '', 'calendar-outline')}
                {fila('Género', miData.generoTexto, 'male-female-outline')}
                {fila('Peso', miData.datos.peso ? `${miData.datos.peso} kg` : '', 'barbell-outline')}
                {fila('Altura', miData.datos.altura ? `${miData.datos.altura} m` : '', 'resize-outline')}
                {fila('Alergias', miData.datos.alergias, 'alert-circle-outline')}
                {fila('Medicamentos que toma', miData.datos.medicamentos, 'medkit-outline')}
                {fila('Enfermedades que tiene', miData.datos.enfermedades, 'pulse-outline')}
                <Text style={styles.nota}>Estos datos ayudan a personalizar sus recomendaciones.</Text>
              </>
            ) : (
              <>
                {campo('Nombre completo', 'nombre', { placeholder: 'Ej: Juan Pérez', maximo: 100 })}
                <View style={styles.filaCampos}>
                  <View style={styles.mitad}>
                    {campo('Fecha de nacimiento', 'fechaNacimiento', { placeholder: 'AAAA-MM-DD' })}
                  </View>
                  <View style={styles.mitad}>
                    {campo('Peso (kg)', 'peso', { placeholder: 'Ej: 70.5', numerico: true })}
                  </View>
                </View>
                {campo('Altura (metros)', 'altura', { placeholder: 'Ej: 1.65', numerico: true })}

                <Text style={styles.campoEtiqueta}>Género</Text>
                <View style={styles.filaGenero}>
                  {(['masculino', 'femenino'] as const).map((genero) => {
                    const activo = miData.formulario.genero === genero;
                    return (
                      <TouchableOpacity
                        key={genero}
                        style={[styles.botonGenero, activo && styles.botonGeneroActivo]}
                        onPress={() => miData.cambiar('genero', genero)}
                        accessibilityRole="radio"
                        aria-checked={activo}
                      >
                        <Text style={[styles.botonGeneroTexto, activo && styles.botonGeneroTextoActivo]}>
                          {genero === 'masculino' ? 'Hombre' : 'Mujer'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {campo('Alergias', 'alergias', { placeholder: 'Ej: penicilina, mariscos', multilinea: true })}
                {campo('Medicamentos que toma', 'medicamentos', { placeholder: 'Ej: metformina 850 mg', multilinea: true })}
                {campo('Enfermedades que tiene', 'enfermedades', { placeholder: 'Ej: diabetes, presión alta', multilinea: true })}

                <TouchableOpacity
                  style={[styles.botonPrincipal, styles.botonAncho]}
                  onPress={miData.guardar}
                  disabled={miData.guardando}
                >
                  {miData.guardando
                    ? <ActivityIndicator color={pal.sobreMarca} />
                    : <Text style={styles.botonPrincipalTexto}>GUARDAR</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botonSecundario}
                  onPress={miData.cancelar}
                  disabled={miData.guardando}
                >
                  <Text style={styles.botonSecundarioTexto}>Cancelar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        {!miData.editando && (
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
        )}

        {!miData.editando && (
          <View style={styles.tarjeta}>
            <Text style={styles.tarjetaTitulo}>Mi cuenta</Text>
            <CuentaLinks />
          </View>
        )}
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={miData.editando ? ['top', 'bottom'] : ['top']}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>MI DATA</Text>
        <Text style={styles.subtitulo}>Su perfil, su cuenta y la apariencia de la app.</Text>
      </View>
      <KeyboardAvoidingView style={styles.cuerpo} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {contenido}
      </KeyboardAvoidingView>
      {!miData.editando && !hideBottomBar && <BarraInferior actual="data" navigation={navigation} />}
    </SafeAreaView>
  );
}

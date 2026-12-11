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
import ErrorBanner from '../../../components/ErrorBanner';
import { useColores, useEstilos } from '../../../theme/ThemeContext';
import crearStyles from '../MiDataScreen.styles';
import useEditarPerfil from './useEditarPerfil';
import type { CampoEditablePerfil } from '../../../validations/editarPerfil.validation';
import CampoFecha from '../../../components/CampoFecha';

export default function EditarPerfilScreen() {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const perfil = useEditarPerfil();

  const campo = (
    etiqueta: string,
    clave: CampoEditablePerfil,
    opciones: {
      placeholder?: string;
      numerico?: boolean;
      telefono?: boolean;
      multilinea?: boolean;
      maximo?: number;
    } = {}
  ) => (
    <View style={styles.campo} key={clave}>
      <Text style={styles.campoEtiqueta}>{etiqueta}</Text>
      {clave === 'fechaNacimiento' ? (
        <CampoFecha
          value={perfil.paciente.fechaNacimiento ?? ''}
          onChange={(valor) => perfil.cambiar('fechaNacimiento', valor)}
          editable={!perfil.guardando}
          error={perfil.errores.fechaNacimiento.length > 0}
        />
      ) : (
        <TextInput
          style={[
            styles.input,
            opciones.multilinea && styles.inputMultilinea,
            perfil.errores[clave].length > 0 && styles.inputError,
          ]}
          value={
            clave === 'peso' || clave === 'altura'
              ? perfil.camposNumericos[clave]
              : String(perfil.paciente[clave] ?? '')
          }
          onChangeText={(valor) => perfil.cambiar(clave, valor)}
          placeholder={opciones.placeholder}
          placeholderTextColor={pal.textoTenue}
          keyboardType={
            opciones.telefono ? 'phone-pad' : opciones.numerico ? 'decimal-pad' : 'default'
          }
          multiline={opciones.multilinea}
          maxLength={opciones.maximo}
          editable={!perfil.guardando}
        />
      )}
      {perfil.errores[clave].length > 0 ? (
        <Text style={styles.fieldError}>{perfil.errores[clave].join('\n')}</Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={[styles.encabezado, { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }]}>
        <TouchableOpacity
          onPress={perfil.volver}
          disabled={perfil.guardando}
          accessibilityRole="button"
          accessibilityLabel="Volver a mis datos"
          style={{ padding: 8, marginRight: 8 }}
        >
          <Ionicons name="arrow-back" size={24} color={pal.texto} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.titulo, { fontSize: 24 }]}>EDITAR PERFIL</Text>
          <Text style={[styles.subtitulo, { textAlign: 'left' }]}>Actualice su información personal.</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.cuerpo}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {perfil.cargando ? (
          <View style={styles.centro}>
            <ActivityIndicator size="large" color="#7EBAE4" />
            <Text style={styles.textoCentro}>Cargando sus datos...</Text>
          </View>
        ) : perfil.error ? (
          <View style={[styles.tarjeta, styles.tarjetaAviso]}>
            <Ionicons name="cloud-offline-outline" size={44} color={pal.textoTenue} />
            <Text style={styles.textoCentro}>No se pudieron cargar sus datos. Revise su conexión.</Text>
            <TouchableOpacity style={styles.botonPrincipal} onPress={perfil.cargar}>
              <Text style={styles.botonPrincipalTexto}>REINTENTAR</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.tarjeta}>
              <ErrorBanner messages={perfil.errores.general} />
              {campo('Nombre completo', 'nombre', { placeholder: 'Ej: Juan Pérez', maximo: 100 })}
              {campo('Teléfono', 'telefono', { placeholder: 'Ej: +1 809 555 1234', telefono: true })}
              <View style={styles.filaCampos}>
                <View style={styles.mitad}>
                  {campo('Fecha de nacimiento', 'fechaNacimiento', { placeholder: 'AAAA-MM-DD' })}
                </View>
                <View style={styles.mitad}>
                  {campo('Peso (kg)', 'peso', { placeholder: 'Ej: 70.5', numerico: true })}
                </View>
              </View>
              {campo('Altura (cm)', 'altura', { placeholder: 'Ej: 165', numerico: true })}

              <Text style={styles.campoEtiqueta}>Género</Text>
              <View style={styles.filaGenero}>
                {(['masculino', 'femenino'] as const).map((genero) => {
                  const activo = perfil.paciente.genero === genero;
                  return (
                    <TouchableOpacity
                      key={genero}
                      style={[
                        styles.botonGenero,
                        perfil.errores.genero.length > 0 && styles.inputError,
                        activo && styles.botonGeneroActivo,
                      ]}
                      onPress={() => perfil.cambiar('genero', genero)}
                      disabled={perfil.guardando}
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
              {perfil.errores.genero.length > 0 ? (
                <Text style={styles.fieldError}>{perfil.errores.genero.join('\n')}</Text>
              ) : null}

              {campo('Alergias', 'alergias', { placeholder: 'Ej: penicilina, mariscos', multilinea: true })}
              {campo('Medicamentos que toma', 'medicamentosActuales', { placeholder: 'Ej: metformina 850 mg', multilinea: true })}
              {campo('Enfermedades que tiene', 'enfermedadesCronicas', { placeholder: 'Ej: diabetes, presión alta', multilinea: true })}

              <TouchableOpacity
                style={[styles.botonPrincipal, styles.botonAncho]}
                onPress={perfil.guardar}
                disabled={perfil.guardando}
              >
                {perfil.guardando
                  ? <ActivityIndicator color={pal.sobreMarca} />
                  : <Text style={styles.botonPrincipalTexto}>GUARDAR</Text>}
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

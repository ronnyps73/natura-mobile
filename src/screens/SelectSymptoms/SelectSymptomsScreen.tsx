import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './SelectSymptomsScreen.styles';
import useSelectSymptoms from './useSelectSymptoms';

export default function SelectSymptomsScreen({ route, navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const {
    selectedSymptoms,
    otherSymptom,
    setOtherSymptom,
    loading,
    mostrarOtros,
    setMostrarOtros,
    secciones,
    generales,
    esPersonalizado,
    otrosMarcados,
    toggleSymptom,
    handleContinue,
  } = useSelectSymptoms(route, navigation);

  const renderChips = (lista: string[], enSeccion: boolean = false) => (
    <View style={[styles.chipContainer, enSeccion && styles.chipContainerSeccion]}>
      {lista.map((item) => {
        const isSelected = selectedSymptoms.includes(item);
        return (
          <TouchableOpacity
            key={item}
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => toggleSymptom(item)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {isSelected ? '✓ ' : ''}{item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  // ✅ Guardar síntomas en el backend

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >
          <Text style={styles.title}>
            ¿QUÉ SÍNTOMAS{'\n'}TIENES?
          </Text>

          <View style={styles.scrollHintContainer}>
            <Ionicons name="chevron-down-circle" size={20} color="#7EBAE4" />
            <Text style={styles.scrollHintText}>Desliza hacia abajo para ver más opciones</Text>
          </View>

          {esPersonalizado ? (
            <>
              {/* Una sección por cada diagnóstico elegido */}
              {secciones.map((seccion) => (
                <View key={seccion.diagnostico} style={styles.seccion}>
                  <View style={styles.seccionHeader}>
                    <Ionicons name="medkit-outline" size={22} color={pal.enlace} />
                    <Text style={styles.seccionTitulo}>Síntomas de {seccion.diagnostico}</Text>
                  </View>
                  {renderChips(seccion.sintomas, true)}
                </View>
              ))}

              {/* La lista general queda disponible, pero oculta hasta que la pidan */}
              {generales.length > 0 && (
                <TouchableOpacity
                  style={styles.verOtrosButton}
                  onPress={() => setMostrarOtros(!mostrarOtros)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={mostrarOtros ? 'chevron-up' : 'chevron-down'} size={22} color={pal.enlace} />
                  <Text style={styles.verOtrosText}>
                    {mostrarOtros ? 'OCULTAR OTROS SÍNTOMAS' : 'VER OTROS SÍNTOMAS'}
                    {!mostrarOtros && otrosMarcados > 0
                      ? ` (${otrosMarcados} marcado${otrosMarcados > 1 ? 's' : ''})`
                      : ''}
                  </Text>
                </TouchableOpacity>
              )}

              {mostrarOtros && generales.length > 0 && (
                <View style={styles.seccion}>
                  <View style={[styles.seccionHeader, styles.seccionHeaderGeneral]}>
                    <Ionicons name="list-outline" size={22} color={pal.textoSuave} />
                    <Text style={[styles.seccionTitulo, styles.seccionTituloGeneral]}>Otros síntomas</Text>
                  </View>
                  {renderChips(generales, true)}
                </View>
              )}
            </>
          ) : (
            renderChips(generales)
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Escribe otro síntoma:</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej: Picazón en la piel..."
              placeholderTextColor={pal.textoTenue}
              value={otherSymptom}
              onChangeText={setOtherSymptom}
            />
          </View>

          <View style={{ flex: 1, minHeight: 20 }} />

          <TouchableOpacity
            style={[
              styles.continueButton,
              (selectedSymptoms.length === 0 && !otherSymptom.trim()) && styles.disabledButton
            ]}
            disabled={selectedSymptoms.length === 0 && !otherSymptom.trim() || loading}
            onPress={handleContinue}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.continueButtonText}>CONTINUAR</Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './SelectDiagnosisScreen.styles';
import useSelectDiagnosis, { NO_DIAGNOSIS_OPTION } from './useSelectDiagnosis';

export default function SelectDiagnosisScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const {
    diagnosisList,
    selectedDiagnoses,
    otherDiagnosis,
    isLoading,
    toggleDiagnosis,
    handleOtherDiagnosisChange,
    handleContinue,
    continuarSinDiagnostico,
  } = useSelectDiagnosis(navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={isLoading}
        >
          <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >
          <Text style={styles.title}>
            INDIQUE SU{'\n'}DIAGNÓSTICO
          </Text>

          <View style={styles.scrollHintContainer}>
            <Ionicons name="chevron-down-circle" size={20} color="#7EBAE4" />
            <Text style={styles.scrollHintText}>Desliza hacia abajo para ver más opciones</Text>
          </View>

          <View style={styles.chipContainer}>
            {diagnosisList.map((item, index) => {
              const isSelected = selectedDiagnoses.includes(item);
              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => toggleDiagnosis(item)}
                  activeOpacity={0.7}
                  disabled={isLoading}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {isSelected ? '✓ ' : ''}{item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ✅ Opción especial "No sé / No tengo diagnóstico" - ancho completo, estilo distinto */}
          <TouchableOpacity
            style={[
              styles.noDiagnosisChip,
              selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION) && styles.noDiagnosisChipSelected
            ]}
            onPress={() => toggleDiagnosis(NO_DIAGNOSIS_OPTION)}
            activeOpacity={0.7}
            disabled={isLoading}
          >
            <Ionicons
              name="help-circle-outline"
              size={20}
              color={selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION) ? pal.enlace : pal.textoTenue}
            />
            <Text style={[
              styles.noDiagnosisChipText,
              selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION) && styles.noDiagnosisChipTextSelected
            ]}>
              {selectedDiagnoses.includes(NO_DIAGNOSIS_OPTION) ? '✓ ' : ''}{NO_DIAGNOSIS_OPTION}
            </Text>
          </TouchableOpacity>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>¿Tiene otro? Escríbalo aquí:</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej: Hernia de disco..."
              placeholderTextColor={pal.textoTenue}
              value={otherDiagnosis}
              onChangeText={handleOtherDiagnosisChange}
              editable={!isLoading}
            />
          </View>

          <View style={{ flex: 1, minHeight: 20 }} />

          <TouchableOpacity
            style={[styles.continueButton, isLoading && styles.disabledButton]}
            disabled={isLoading}
            onPress={handleContinue}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={pal.sobreMarca} size="small" />
                <Text style={styles.loadingText}>Guardando...</Text>
              </View>
            ) : (
              <Text style={styles.continueButtonText}>CONTINUAR</Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

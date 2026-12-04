import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './DiagnosisScreen.styles';
import useDiagnosis from './useDiagnosis';

export default function DiagnosisScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const diagnosis = useDiagnosis(navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={diagnosis.goBack}>
          <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      {/* <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>Evaluación de bienestar</Text>
            <Text style={styles.subtitle}>Ayúdenos a entender mejor su estado actual de salud.</Text>
          </View>

          <View style={styles.questionSection}>
            <Text style={styles.questionText}>¿Tiene un diagnóstico médico previo?</Text>
            <View style={styles.yesNoContainer}>
              <TouchableOpacity
                style={[
                  styles.choiceButton,
                  diagnosis.hasDiagnosis === true && styles.choiceButtonSelected,
                ]}
                onPress={() => diagnosis.handleHasDiagnosisSelect(true)}
              >
                <Text
                  style={[
                    styles.choiceText,
                    diagnosis.hasDiagnosis === true && styles.choiceTextSelected,
                  ]}
                >
                  SÍ, TENGO
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.choiceButton,
                  diagnosis.hasDiagnosis === false && styles.choiceButtonSelected,
                ]}
                onPress={() => diagnosis.handleHasDiagnosisSelect(false)}
              >
                <Text
                  style={[
                    styles.choiceText,
                    diagnosis.hasDiagnosis === false && styles.choiceTextSelected,
                  ]}
                >
                  NO, SOLO SÍNTOMAS
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {diagnosis.hasDiagnosis !== null && (
            <View style={{ width: '100%' }}>
              <Text style={styles.dynamicTitle}>
                {diagnosis.hasDiagnosis
                  ? 'Seleccione sus diagnósticos:'
                  : '¿Qué malestares presenta?'}
              </Text>

              <View style={styles.chipContainer}>
                {diagnosis.currentList.map((item, index) => {
                  const isSelected = diagnosis.selectedItems.includes(item);
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() => diagnosis.toggleItem(item)}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {isSelected ? '✓ ' : ''}{item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  {diagnosis.hasDiagnosis
                    ? '¿Otro diagnóstico? Escríbalo aquí:'
                    : '¿Siente algo más? (Opcional)'}
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder={diagnosis.hasDiagnosis
                    ? 'Ej: Ovario poliquístico...'
                    : 'Describa otros malestares...'}
                  placeholderTextColor={pal.textoTenue}
                  multiline
                  numberOfLines={4}
                  value={diagnosis.otherDetails}
                  onChangeText={diagnosis.setOtherDetails}
                />
              </View>
            </View>
          )}

          <View style={{ flex: 1, minHeight: 40 }} />

          <TouchableOpacity
            style={[
              styles.continueButton,
              (diagnosis.hasDiagnosis === null
                || (diagnosis.selectedItems.length === 0 && !diagnosis.otherDetails))
                && styles.disabledButton,
            ]}
            disabled={
              diagnosis.hasDiagnosis === null
              || (diagnosis.selectedItems.length === 0 && !diagnosis.otherDetails)
            }
            onPress={diagnosis.handleAnalyze}
          >
            <Text style={styles.continueButtonText}>VER MIS RECOMENDACIONES</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView> */}
    </SafeAreaView>
  );
}

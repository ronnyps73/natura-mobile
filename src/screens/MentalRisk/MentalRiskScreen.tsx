import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NINGUNA_OPCION_EMOCIONAL } from '../../config/emocionesPorDiagnostico';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './MentalRiskScreen.styles';
import useMentalRisk from './useMentalRisk';

export default function MentalRiskScreen({ route, navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const mentalRisk = useMentalRisk(route, navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={mentalRisk.isLoading}
        >
          <Ionicons name="arrow-back" size={32} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>FACTORES DE{'\n'}RIESGO Y MENTAL</Text>
        <Text style={styles.subtitle}>
          Las emociones impactan su salud física. ¿Ha experimentado algo de esto últimamente?
        </Text>

        {mentalRisk.seccionesDiagnostico.map((seccion) => (
          <View key={seccion.diagnostico} style={styles.seccion}>
            <View style={styles.seccionHeader}>
              <Ionicons name="medkit-outline" size={22} color={pal.enlace} />
              <Text style={styles.seccionTitulo}>{seccion.diagnostico}</Text>
            </View>
            <View style={[styles.chipContainer, styles.chipContainerSeccion]}>
              {seccion.opciones.map((item) => {
                const isSelected = mentalRisk.selectedRisks.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => mentalRisk.toggleRisk(item)}
                    activeOpacity={0.7}
                    disabled={mentalRisk.isLoading}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                      {isSelected ? '✓ ' : ''}{item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        {mentalRisk.esPersonalizado && (
          <View style={[styles.seccionHeader, styles.seccionHeaderGeneral]}>
            <Ionicons name="people-outline" size={22} color={pal.textoSuave} />
            <Text style={[styles.seccionTitulo, styles.seccionTituloGeneral]}>
              Situaciones de su vida
            </Text>
          </View>
        )}

        <View style={styles.chipContainer}>
          {mentalRisk.risksList.map((item, index) => {
            const isSelected = mentalRisk.selectedRisks.includes(item);
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.chip,
                  isSelected && styles.chipSelected,
                  item === NINGUNA_OPCION_EMOCIONAL && { width: '100%', marginTop: 10 },
                ]}
                onPress={() => mentalRisk.toggleRisk(item)}
                activeOpacity={0.7}
                disabled={mentalRisk.isLoading}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                  {isSelected ? '✓ ' : ''}{item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {(mentalRisk.selectedRisks.includes('Sufro de maltrato')
          || mentalRisk.selectedRisks.includes('Siento tristeza constante')) && (
          <View style={styles.ayudaBox}>
            <Text style={styles.ayudaTitulo}>No estás solo/a</Text>
            <Text style={styles.ayudaTexto}>
              Si estás en peligro o piensas en hacerte daño, llama ahora al número de emergencias de tu país (911 en Estados Unidos).
            </Text>
            <Text style={styles.ayudaTexto}>
              En Estados Unidos puedes llamar o escribir al 988, la Línea de Prevención del Suicidio y Crisis. Para hablar en español, marca 988 y luego 2, o escribe AYUDA al 988.
            </Text>
            {mentalRisk.selectedRisks.includes('Sufro de maltrato') && (
              <Text style={styles.ayudaTexto}>
                Si sufres maltrato, la Línea Nacional sobre la Violencia Doméstica de Estados Unidos atiende las 24 horas: 1-800-799-7233 (información en español en espanol.thehotline.org).
              </Text>
            )}
            <Text style={styles.ayudaTexto}>
              Si vives en otro país, busca la línea de ayuda de tu país.
            </Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>¿Desea compartir algo más? (Opcional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Nos importa su bienestar integral..."
            placeholderTextColor={pal.textoTenue}
            multiline
            numberOfLines={3}
            value={mentalRisk.otherRisk}
            onChangeText={mentalRisk.setOtherRisk}
            editable={!mentalRisk.isLoading}
          />
        </View>

        <View style={{ flex: 1, minHeight: 40 }} />

        <TouchableOpacity
          style={[
            styles.continueButton,
            ((mentalRisk.selectedRisks.length === 0 && !mentalRisk.otherRisk.trim())
              || mentalRisk.isLoading) && styles.disabledButton,
          ]}
          disabled={
            (mentalRisk.selectedRisks.length === 0 && !mentalRisk.otherRisk.trim())
            || mentalRisk.isLoading
          }
          onPress={mentalRisk.handleContinue}
        >
          {mentalRisk.isLoading ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <Text style={styles.continueButtonText}>FINALIZAR CUESTIONARIO</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

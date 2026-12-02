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
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './HabitsScreen.styles';
import useHabits from './useHabits';

export default function HabitsScreen({ route, navigation }: { route: any; navigation: any }) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const habits = useHabits(route, navigation);

  const renderChips = (lista: string[], enSeccion: boolean = false) => (
    <View style={[styles.chipContainer, enSeccion && styles.chipContainerSeccion]}>
      {lista.map((item) => {
        const isSelected = habits.selectedHabits.includes(item);
        return (
          <TouchableOpacity
            key={item}
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => habits.toggleHabit(item)}
            activeOpacity={0.7}
            disabled={habits.isLoading}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {isSelected ? '✓ ' : ''}{item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={habits.isLoading}
        >
          <Ionicons name="arrow-back" size={32} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>HÁBITOS Y{'\n'}DIETA</Text>
        <Text style={styles.subtitle}>
          Seleccione los hábitos que mejor describen su día a día.
        </Text>

        {habits.esPersonalizado ? (
          <>
            {habits.secciones.map((seccion) => (
              <View key={seccion.titulo} style={styles.seccion}>
                <View style={styles.seccionHeader}>
                  <Ionicons
                    name={seccion.tipo === 'sintomas' ? 'pulse-outline' : 'medkit-outline'}
                    size={22}
                    color={pal.enlace}
                  />
                  <Text style={styles.seccionTitulo}>{seccion.titulo}</Text>
                </View>
                {renderChips(seccion.habitos, true)}
              </View>
            ))}

            {habits.generales.length > 0 && (
              <TouchableOpacity
                style={styles.verOtrosButton}
                onPress={() => habits.setMostrarOtros(!habits.mostrarOtros)}
                activeOpacity={0.7}
                disabled={habits.isLoading}
              >
                <Ionicons
                  name={habits.mostrarOtros ? 'chevron-up' : 'chevron-down'}
                  size={22}
                  color={pal.enlace}
                />
                <Text style={styles.verOtrosText}>
                  {habits.mostrarOtros ? 'OCULTAR OTROS HÁBITOS' : 'VER OTROS HÁBITOS'}
                  {!habits.mostrarOtros && habits.otrosMarcados > 0
                    ? ` (${habits.otrosMarcados} marcado${habits.otrosMarcados > 1 ? 's' : ''})`
                    : ''}
                </Text>
              </TouchableOpacity>
            )}

            {habits.mostrarOtros && habits.generales.length > 0 && (
              <View style={styles.seccion}>
                <View style={[styles.seccionHeader, styles.seccionHeaderGeneral]}>
                  <Ionicons name="list-outline" size={22} color={pal.textoSuave} />
                  <Text style={[styles.seccionTitulo, styles.seccionTituloGeneral]}>
                    Otros hábitos
                  </Text>
                </View>
                {renderChips(habits.generales, true)}
              </View>
            )}
          </>
        ) : (
          renderChips(habits.generales)
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>¿Otro hábito relevante?</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Ej: Ayuno intermitente..."
            placeholderTextColor={pal.textoTenue}
            value={habits.otherHabit}
            onChangeText={habits.setOtherHabit}
            editable={!habits.isLoading}
            multiline
          />
        </View>

        <View style={{ flex: 1, minHeight: 40 }} />

        <TouchableOpacity
          style={[
            styles.continueButton,
            ((habits.selectedHabits.length === 0 && !habits.otherHabit.trim()) || habits.isLoading)
              && styles.disabledButton,
          ]}
          disabled={
            (habits.selectedHabits.length === 0 && !habits.otherHabit.trim()) || habits.isLoading
          }
          onPress={habits.handleContinue}
        >
          {habits.isLoading ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <Text style={styles.continueButtonText}>CONTINUAR</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

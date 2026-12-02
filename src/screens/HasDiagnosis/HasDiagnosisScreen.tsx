import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './HasDiagnosisScreen.styles';
import useHasDiagnosis from './useHasDiagnosis';

export default function HasDiagnosisScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const diagnosis = useHasDiagnosis(navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={diagnosis.goBack}>
          <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          TIENES ALGÚN{'\n'}DIAGNÓSTICO?
        </Text>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.squareButton}
            activeOpacity={0.7}
            onPress={diagnosis.handleYes}
          >
            <Text style={styles.buttonText}>SI</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.squareButton}
            activeOpacity={0.7}
            onPress={diagnosis.handleNo}
          >
            <Text style={styles.buttonText}>NO</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

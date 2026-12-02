import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './HasSymptomsScreen.styles';
import useHasSymptoms from './useHasSymptoms';

export default function HasSymptomsScreen({ route, navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const symptoms = useHasSymptoms(route, navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={symptoms.goBack}>
          <Ionicons name="arrow-back" size={32} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          ¿TIENES ALGÚN{'\n'}SÍNTOMA?
        </Text>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.squareButton}
            activeOpacity={0.7}
            onPress={symptoms.handleYes}
          >
            <Text style={styles.buttonText}>SI</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.squareButton}
            activeOpacity={0.7}
            onPress={symptoms.handleNo}
          >
            <Text style={styles.buttonText}>NO</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

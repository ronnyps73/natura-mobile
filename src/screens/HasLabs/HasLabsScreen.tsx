import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './HasLabsScreen.styles';
import useHasLabs from './useHasLabs';

export default function HasLabsScreen({ route, navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const { handleYes, handleNo } = useHasLabs(route, navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={32} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          TIENES VALORES{'\n'}DE LABORATORIO{'\n'}?
        </Text>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.squareButton}
            activeOpacity={0.7}
            onPress={handleYes}
          >
            <Text style={styles.buttonText}>SI</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.squareButton}
            activeOpacity={0.7}
            onPress={handleNo}
          >
            <Text style={styles.buttonText}>NO</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

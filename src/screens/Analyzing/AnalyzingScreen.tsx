import React from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEstilos } from '../../theme/ThemeContext';
import crearStyles from './AnalyzingScreen.styles';
import useAnalyzing from './useAnalyzing';

export default function AnalyzingScreen({ route, navigation }: any) {
  const styles = useEstilos(crearStyles);
  useAnalyzing(route, navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.content}>
        <Image
          source={require('../../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <ActivityIndicator size="large" color="#7EBAE4" style={styles.spinner} />

        <Text style={styles.title}>
          NaturMD ESTÁ{'\n'}ANALIZANDO SU{'\n'}INFORMACIÓN...
        </Text>

        <Text style={styles.subtitle}>
          Estamos procesando tus{'\n'}
          datos y/o foto(s).{'\n'}
          Por favor, espera unos{'\n'}
          segundos.
        </Text>
      </View>
    </SafeAreaView>
  );
}

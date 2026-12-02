import React from 'react';
import {
  Animated,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './HomeScreen.styles';
import useHome from './useHome';

const IS_WEB = Platform.OS === 'web';

export default function HomeScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const home = useHome(navigation);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.greetingText}>¡HOLA</Text>
          <Text style={styles.titleText}>BIENVENIDO A</Text>
          <Text style={styles.brandText}>NaturMD!</Text>
        </View>

        <View style={[styles.logoContainer, home.planHoy && styles.logoContainerCompacto]}>
          <Animated.Image
            source={require('../../../assets/logo.png')}
            style={[
              styles.logo,
              home.planHoy && styles.logoCompacto,
              { transform: [{ scale: home.scaleAnim }] },
            ]}
            resizeMode="contain"
          />
        </View>

        {home.planHoy ? (
          <Pressable
            onPress={home.irAlPlanDeHoy}
            style={({ pressed }: any) => [styles.tarjetaHoy, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel={`Su plan de hoy: ${home.planHoy.titulo}. ${home.textoDeResumen(home.planHoy)}`}
          >
            <View style={styles.tarjetaHoyTextos}>
              <Text style={styles.hoyEtiqueta}>SU PLAN DE HOY</Text>
              <Text style={styles.hoyTitulo} numberOfLines={1}>{home.planHoy.titulo}</Text>
              <Text style={styles.hoyDetalle}>{home.textoDeResumen(home.planHoy)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={28} color={pal.enlace} />
          </Pressable>
        ) : (
          <Text style={styles.subtitle}>
            Comencemos a cuidar su salud{'\n'}naturalmente
          </Text>
        )}
      </View>

      {IS_WEB ? (
        <Pressable
          onPress={home.iniciarConsulta}
          disabled={home.authLoading}
          style={({ hovered, pressed }: any) => [
            styles.sliderContainer,
            styles.webButton,
            (hovered || pressed) && { opacity: 0.85 },
          ]}
        >
          <Text style={[styles.sliderText, styles.webButtonText]}>INICIAR CONSULTA  ›</Text>
        </Pressable>
      ) : (
        <View style={styles.sliderContainer}>
          <Animated.Text
            style={[styles.sliderText, { opacity: home.textOpacity }]}
            pointerEvents="none"
          >
            INICIAR CONSULTA
          </Animated.Text>

          <Animated.View
            style={[
              styles.knob,
              { transform: [{ translateX: home.translateX }] },
              home.authLoading && { opacity: 0.5 },
            ]}
            {...home.panHandlers}
          >
            <Text style={styles.knobArrow}>›</Text>
          </Animated.View>
        </View>
      )}

      <Text style={styles.disclaimer}>
        NaturMD ofrece información general de bienestar de NaturMD. No es un dispositivo médico, no diagnostica ni trata enfermedades y no reemplaza la consulta con un profesional de la salud.
      </Text>
      <Pressable onPress={home.abrirPrivacidad} accessibilityRole="link">
        <Text style={styles.privacyLink}>Política de privacidad</Text>
      </Pressable>
    </SafeAreaView>
  );
}

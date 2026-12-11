import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Linking, PanResponder, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PRIVACY_URL } from '../../config/legal';
import { resumenDeHoy, textoDeResumen } from '../../services/planDiarioService';
import type { ResumenHoy } from '../../services/planDiarioService';
import { useAuth } from '../../hooks/useAuth';
import { SLIDER_METRICS } from './HomeScreen.styles';

const IS_WEB = Platform.OS === 'web';

export default function useHome(navigation: any) {
  const { session, loading: authLoading } = useAuth();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(1)).current;
  const hasNavigated = useRef(false);
  const [planHoy, setPlanHoy] = useState<ResumenHoy | null>(null);

  useFocusEffect(
    useCallback(() => {
      let vivo = true;
      resumenDeHoy()
        .then((resumen) => { if (vivo) setPlanHoy(resumen); })
        .catch((error) => console.error('Error al cargar el plan de hoy:', error));
      return () => { vivo = false; };
    }, [])
  );

  useEffect(() => {
    const animacion = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.25,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    animacion.start();
    return () => animacion.stop();
  }, [scaleAnim]);

  const iniciarConsulta = useCallback(() => {
    if (authLoading || hasNavigated.current) return;
    hasNavigated.current = true;
    navigation.navigate(session ? 'Consultations' : 'Login');
    if (IS_WEB) setTimeout(() => { hasNavigated.current = false; }, 500);
  }, [authLoading, navigation, session]);

  const panResponder = useMemo(
    () => PanResponder.create({
      onStartShouldSetPanResponder: () => !authLoading,
      onMoveShouldSetPanResponder: () => !authLoading,
      onPanResponderMove: (_, gestureState) => {
        const newX = Math.max(0, Math.min(gestureState.dx, SLIDER_METRICS.maxTranslate));
        translateX.setValue(newX);
        textOpacity.setValue(1 - newX / SLIDER_METRICS.maxTranslate);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx >= SLIDER_METRICS.maxTranslate * 0.85) {
          Animated.timing(translateX, {
            toValue: SLIDER_METRICS.maxTranslate,
            duration: 150,
            useNativeDriver: true,
          }).start(() => {
            iniciarConsulta();
            setTimeout(() => {
              translateX.setValue(0);
              textOpacity.setValue(1);
              hasNavigated.current = false;
            }, 500);
          });
          Animated.timing(textOpacity, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }).start();
          return;
        }

        Animated.parallel([
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 8,
          }),
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      },
    }),
    [authLoading, iniciarConsulta, textOpacity, translateX]
  );

  return {
    planHoy,
    textoDeResumen,
    scaleAnim,
    translateX,
    textOpacity,
    panHandlers: panResponder.panHandlers,
    iniciarConsulta,
    irAlPlanDeHoy: () => navigation.navigate('Hoy'),
    abrirPrivacidad: () => Linking.openURL(PRIVACY_URL),
    authLoading,
  };
}

import { Dimensions, StyleSheet } from 'react-native';
import type { Paleta } from '../../theme/paletas';

const SCREEN_WIDTH = Dimensions.get('window').width;
const KNOB_SIZE = 50;
const BUTTON_PADDING = 6;

export const SLIDER_METRICS = {
  buttonWidth: SCREEN_WIDTH * 0.85,
  knobSize: KNOB_SIZE,
  padding: BUTTON_PADDING,
  maxTranslate: SCREEN_WIDTH * 0.85 - KNOB_SIZE - BUTTON_PADDING * 2,
};

const crearStyles = (pal: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pal.fondo,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 50,
  },
  topDecoration: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 35,
    borderColor: '#7EBAE4',
    opacity: 0.8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  greetingText: {
    fontSize: 26,
    fontWeight: '800',
    color: pal.texto,
    letterSpacing: 1,
  },
  titleText: {
    fontSize: 30,
    fontWeight: '900',
    color: pal.texto,
    marginTop: 5,
  },
  brandText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: pal.texto,
    marginTop: 5,
  },
  logoContainer: {
    height: 250,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 380,
    height: 380,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: pal.texto,
    textAlign: 'center',
    lineHeight: 28,
  },
  logoContainerCompacto: {
    height: 160,
    marginBottom: 24,
  },
  logoCompacto: {
    width: 260,
    height: 260,
  },
  tarjetaHoy: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '88%',
    maxWidth: 420,
    backgroundColor: pal.tarjeta,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#7EBAE4',
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  tarjetaHoyTextos: {
    flex: 1,
    marginRight: 8,
  },
  hoyEtiqueta: {
    fontSize: 12,
    fontWeight: '900',
    color: pal.enlace,
    letterSpacing: 1,
  },
  hoyTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: pal.texto,
    marginTop: 4,
  },
  hoyDetalle: {
    fontSize: 14,
    color: pal.textoSuave,
    marginTop: 4,
    lineHeight: 20,
  },
  sliderContainer: {
    width: SLIDER_METRICS.buttonWidth,
    height: SLIDER_METRICS.knobSize + SLIDER_METRICS.padding * 2,
    backgroundColor: '#7EBAE4',
    borderRadius: (SLIDER_METRICS.knobSize + SLIDER_METRICS.padding * 2) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  sliderText: {
    position: 'absolute',
    fontSize: 18,
    fontWeight: 'bold',
    color: pal.texto,
    letterSpacing: 1,
    marginLeft: SLIDER_METRICS.knobSize / 2,
  },
  webButton: {
    width: '90%',
    maxWidth: 420,
    cursor: 'pointer',
  } as any,
  webButtonText: {
    position: 'relative',
    marginLeft: 0,
  },
  knob: {
    position: 'absolute',
    left: SLIDER_METRICS.padding,
    width: SLIDER_METRICS.knobSize,
    height: SLIDER_METRICS.knobSize,
    borderRadius: SLIDER_METRICS.knobSize / 2,
    backgroundColor: pal.tarjeta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  disclaimer: {
    fontSize: 11.5,
    lineHeight: 16,
    color: pal.textoSuave,
    textAlign: 'center',
    paddingHorizontal: 28,
  },
  privacyLink: {
    fontSize: 12,
    color: pal.enlace,
    textDecorationLine: 'underline',
    marginTop: 6,
    paddingVertical: 4,
  },
  knobArrow: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#7EBAE4',
    marginTop: -2,
  },
});

export default crearStyles;

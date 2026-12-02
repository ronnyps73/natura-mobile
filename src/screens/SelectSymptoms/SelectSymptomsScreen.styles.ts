import { Platform, StatusBar, StyleSheet } from 'react-native';
import type { Paleta } from '../../theme/paletas';

const crearStyles = (pal: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pal.fondo,
  },
  topDecoration: {
    position: 'absolute', top: -80, right: -80, width: 200, height: 200,
    borderRadius: 100, borderWidth: 35, borderColor: '#7EBAE4', opacity: 0.8,
  },
  topBar: {
    width: '100%', paddingHorizontal: 20,
    top: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 40),
    alignItems: 'flex-start', zIndex: 10, position: 'absolute',
  },
  backButton: { padding: 5 },
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1, paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 120 : 140,
    paddingBottom: 40, alignItems: 'center',
  },
  title: {
    fontSize: 28, fontWeight: '900', color: pal.texto,
    textAlign: 'center', marginBottom: 20, letterSpacing: 0.5,
  },
  scrollHintContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: pal.acentoSuave,
    paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, marginBottom: 25,
    borderWidth: 1, borderColor: '#7EBAE4',
  },
  scrollHintText: {
    color: pal.textoMedio, fontSize: 14, fontWeight: 'bold', marginLeft: 8,
  },
  chipContainer: {
    flexDirection: 'row', flexWrap: 'wrap', width: '100%',
    justifyContent: 'space-between', marginBottom: 30,
  },
  chip: {
    width: '48%', backgroundColor: pal.tarjeta, borderWidth: 2, borderColor: pal.borde,
    paddingVertical: 18, paddingHorizontal: 10, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center', marginBottom: 15,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 3, elevation: 3, minHeight: 70,
  },
  chipSelected: {
    backgroundColor: pal.acentoSuave, borderColor: '#7EBAE4', borderWidth: 3,
  },
  chipText: {
    fontSize: 15, color: pal.textoSuave, fontWeight: 'bold', textAlign: 'center',
  },
  chipTextSelected: { color: pal.enlace, fontSize: 16 },
  // ✅ Secciones de síntomas por diagnóstico
  chipContainerSeccion: { marginBottom: 10 },
  seccion: { width: '100%' },
  seccionHeader: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: pal.acentoSuave, borderLeftWidth: 5, borderLeftColor: '#7EBAE4',
    borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 15,
  },
  seccionHeaderGeneral: { backgroundColor: pal.campo, borderLeftColor: pal.textoTenue },
  seccionTitulo: {
    flex: 1, fontSize: 18, fontWeight: '900', color: pal.enlace, marginLeft: 10,
  },
  seccionTituloGeneral: { color: pal.textoSuave },
  verOtrosButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%',
    backgroundColor: pal.tarjeta, borderWidth: 2, borderColor: '#7EBAE4', borderRadius: 15,
    paddingVertical: 16, paddingHorizontal: 12, marginTop: 5, marginBottom: 25,
  },
  verOtrosText: {
    flexShrink: 1, fontSize: 16, fontWeight: 'bold', color: pal.enlace,
    marginLeft: 8, letterSpacing: 0.5, textAlign: 'center',
  },
  inputContainer: {
    width: '100%', marginBottom: 30,
  },
  inputLabel: {
    fontSize: 16, fontWeight: 'bold', color: pal.textoMedio, marginBottom: 10,
  },
  textInput: {
    color: pal.texto,
    width: '100%', backgroundColor: pal.tarjeta, borderRadius: 15, padding: 18,
    borderWidth: 2, borderColor: pal.borde, fontSize: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 2, elevation: 1,
  },
  continueButton: {
    backgroundColor: '#7EBAE4', paddingVertical: 20, borderRadius: 30, width: '100%',
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 8, elevation: 5,
  },
  disabledButton: { opacity: 0.5 },
  continueButtonText: { fontSize: 18, fontWeight: 'bold', color: pal.sobreMarca, letterSpacing: 1 },
});

export default crearStyles;

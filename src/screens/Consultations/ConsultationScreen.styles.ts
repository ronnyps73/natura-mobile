import { StyleSheet } from 'react-native';
import type { Paleta } from '../../theme/paletas';

const crearStyles = (pal: Paleta) => StyleSheet.create({
  container: { flex: 1, backgroundColor: pal.fondo },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: pal.velo,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  topDecoration: {
    position: 'absolute', top: -80, right: -80, width: 200, height: 200,
    borderRadius: 100, borderWidth: 35, borderColor: '#7EBAE4', opacity: 0.8,
  },
  topBar: { width: '100%', paddingHorizontal: 20, paddingTop: 10, alignItems: 'flex-start', zIndex: 10 },
  backButton: { padding: 5 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, alignItems: 'center', paddingBottom: 40 },
  topSection: { width: '100%', alignItems: 'center' },
  spacer: { flex: 1, minHeight: 40 },
  header: { alignItems: 'center', marginBottom: 50, marginTop: 10 },
  brandText: { fontSize: 34, fontWeight: '900', color: pal.texto, marginBottom: 8, letterSpacing: 0.5 },
  subtitle: { fontSize: 18, fontWeight: '500', textAlign: 'center', color: pal.textoSuave },
  genderContainer: { width: '100%', alignItems: 'center', marginBottom: 20 },
  genderButton: {
    width: '95%', paddingVertical: 20, borderRadius: 15, alignItems: 'center',
    marginBottom: 18, borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  maleButton: { backgroundColor: '#7EBAE4' },
  femaleButton: { backgroundColor: '#C39BD3' },
  selectedButton: { borderColor: pal.textoMedio, borderWidth: 3 },
  genderText: { fontSize: 18, fontWeight: 'bold', color: pal.sobreMarca, letterSpacing: 1 },
  continueButton: {
    backgroundColor: '#7EBAE4', paddingVertical: 18, paddingHorizontal: 40,
    borderRadius: 30, width: '90%', alignItems: 'center', borderWidth: 2, borderColor: pal.bordeBoton,
  },
  continueButtonText: { fontSize: 16, fontWeight: 'bold', color: pal.sobreMarca, letterSpacing: 1 },
});

export default crearStyles;

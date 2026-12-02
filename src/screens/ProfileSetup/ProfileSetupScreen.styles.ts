import { StyleSheet } from 'react-native';
import type { Paleta } from '../../theme/paletas';

const crearStyles = (pal: Paleta) => StyleSheet.create({
  container: { flex: 1, backgroundColor: pal.fondo },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 16, color: pal.textoSuave },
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
  modalOverlay: {
    flex: 1, backgroundColor: pal.velo, justifyContent: 'center', alignItems: 'center',
  },
  modalContent: {
    width: '88%',
    maxWidth: 420, backgroundColor: pal.tarjeta, borderRadius: 20, padding: 25,
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 10,
  },
  closeModalButton: { position: 'absolute', top: 15, right: 15, zIndex: 1, padding: 5 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: pal.textoMedio, marginTop: 10 },
  modalSubtitle: { fontSize: 13, color: pal.textoSuave, marginBottom: 20, textAlign: 'center' },
  inputGroup: { width: '100%', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: 'bold', color: pal.textoSuave, marginBottom: 5, marginLeft: 5 },
  input: {
    color: pal.texto,
    backgroundColor: pal.campo, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: pal.borde, fontSize: 15, width: '100%',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  halfInput: { width: '48%' },
  saveModalButton: {
    backgroundColor: '#7EBAE4', paddingVertical: 15, paddingHorizontal: 30,
    borderRadius: 15, marginTop: 15, width: '100%', alignItems: 'center',
  },
  saveModalButtonText: { fontSize: 16, fontWeight: 'bold', color: pal.sobreMarca, letterSpacing: 0.5 },
});

export default crearStyles;

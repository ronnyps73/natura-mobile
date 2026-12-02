import { Platform, StatusBar, StyleSheet } from 'react-native';
import type { Paleta } from '../../theme/paletas';

const crearStyles = (pal: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pal.fondo,
  },
  topBar: {
    width: '100%',
    paddingHorizontal: 20,
    top: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight ? StatusBar.currentHeight + 15 : 50),
    alignItems: 'flex-start',
    zIndex: 10,
    position: 'absolute',
  },
  backButton: {
    padding: 5,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 120,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    marginBottom: 30,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: pal.texto,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: pal.textoSuave,
    lineHeight: 24,
  },
  questionSection: {
    width: '100%',
    marginBottom: 30,
    backgroundColor: pal.tarjeta,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  questionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: pal.textoMedio,
    marginBottom: 15,
    textAlign: 'center',
  },
  yesNoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  choiceButton: {
    width: '48%',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: pal.borde,
    backgroundColor: pal.fondo,
  },
  choiceButtonSelected: {
    borderColor: '#7EBAE4',
    backgroundColor: pal.acentoSuave,
  },
  choiceText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: pal.textoSuave,
  },
  choiceTextSelected: {
    color: '#7EBAE4',
  },
  dynamicTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: pal.texto,
    marginBottom: 15,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    marginBottom: 30,
    gap: 10,
  },
  chip: {
    backgroundColor: pal.tarjeta,
    borderWidth: 1,
    borderColor: pal.borde,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  chipSelected: {
    backgroundColor: '#7EBAE4',
    borderColor: '#7EBAE4',
  },
  chipText: {
    fontSize: 14,
    color: pal.textoSuave,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: pal.textoMedio,
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: pal.campo,
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: pal.borde,
    fontSize: 15,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  continueButton: {
    backgroundColor: '#7EBAE4',
    paddingVertical: 18,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
  },
});

export default crearStyles;

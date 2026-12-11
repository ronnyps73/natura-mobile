import { StyleSheet } from 'react-native';
import type { Paleta } from '../../../theme/paletas';

const crearStyles = (pal: Paleta) =>
  StyleSheet.create({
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
    inputError: { borderColor: '#B42318' },
    fieldError: { color: '#B42318', fontSize: 12, marginTop: 4, marginLeft: 5 },
    row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
    halfInput: { width: '48%' },
    saveModalButton: {
      backgroundColor: '#7EBAE4', paddingVertical: 15, paddingHorizontal: 30,
      borderRadius: 15, marginTop: 15, width: '100%', alignItems: 'center',
    },
    saveModalButtonText: { fontSize: 16, fontWeight: 'bold', color: pal.sobreMarca, letterSpacing: 0.5 },
  });

export default crearStyles;

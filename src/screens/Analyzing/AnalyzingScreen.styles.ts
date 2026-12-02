import { StyleSheet } from 'react-native';
import type { Paleta } from '../../theme/paletas';

const crearStyles = (pal: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pal.fondo,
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
    paddingHorizontal: 30,
  },
  logo: {
    width: 350,
    height: 350,
    marginBottom: 50,
  },
  spinner: {
    transform: [{ scale: 1.5 }],
    marginBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: pal.texto,
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 1,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 16,
    color: pal.textoSuave,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default crearStyles;

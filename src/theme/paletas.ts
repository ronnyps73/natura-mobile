// src/theme/paletas.ts
// Colores de la app en modo claro y modo oscuro. Los colores de marca (celeste del botón,
// texto negro sobre el botón) no cambian; solo cambian fondos, textos y bordes.
export type Paleta = {
  esOscuro: boolean;
  marca: string;          // celeste de marca (botones, bordes)
  sobreMarca: string;     // texto sobre el celeste (siempre oscuro)
  bordeBoton: string;     // borde de los botones principales
  fondo: string;
  tarjeta: string;
  campo: string;          // fondo de campos de texto y chips
  borde: string;
  bordeSuave: string;     // separadores finos
  texto: string;
  textoMedio: string;
  textoSuave: string;
  textoTenue: string;
  enlace: string;         // azul de enlaces y texto destacado
  acentoSuave: string;    // fondo celeste claro (selección)
  sombra: string;
  velo: string;           // fondo oscuro detrás de ventanas emergentes
  avisoFondo: string;
  avisoBorde: string;
  avisoTexto: string;
  avisoTextoSuave: string;
  exitoFondo: string;
  exitoTexto: string;
  peligro: string;        // rojo (texto e iconos)
  peligroFuerte: string;
  fondoExterior: string;  // fondo detrás de la columna en web
};

export const CLARA: Paleta = {
  esOscuro: false,
  marca: '#7EBAE4',
  sobreMarca: '#000',
  bordeBoton: '#000',
  fondo: '#FAFAFA',
  tarjeta: '#FFF',
  campo: '#F3F4F6',
  borde: '#E5E7EB',
  bordeSuave: '#F0F0F0',
  texto: '#000',
  textoMedio: '#333',
  textoSuave: '#555',
  textoTenue: '#999',
  enlace: '#0056B3',
  acentoSuave: '#EBF5FB',
  sombra: '#000',
  velo: 'rgba(0,0,0,0.5)',
  avisoFondo: '#FFF8E1',
  avisoBorde: '#FFE082',
  avisoTexto: '#4E3B00',
  avisoTextoSuave: '#795548',
  exitoFondo: '#E8F5E9',
  exitoTexto: '#2E7D32',
  peligro: '#C62828',
  peligroFuerte: '#B71C1C',
  fondoExterior: '#E8EEF3',
};

export const OSCURA: Paleta = {
  esOscuro: true,
  marca: '#7EBAE4',
  sobreMarca: '#000',
  bordeBoton: '#000',
  fondo: '#101316',
  tarjeta: '#1B1F24',
  campo: '#262B31',
  borde: '#363C44',
  bordeSuave: '#2A2F36',
  texto: '#F2F4F6',
  textoMedio: '#DDE1E5',
  textoSuave: '#B4BAC2',
  textoTenue: '#8B939C',
  enlace: '#8CC6EE',
  acentoSuave: '#1A2A38',
  sombra: '#000',
  velo: 'rgba(0,0,0,0.7)',
  avisoFondo: '#33290F',
  avisoBorde: '#6B5A1F',
  avisoTexto: '#F5DE9A',
  avisoTextoSuave: '#D7B9A8',
  exitoFondo: '#1B3022',
  exitoTexto: '#7FD08B',
  peligro: '#F08A8A',
  peligroFuerte: '#F5A3A3',
  fondoExterior: '#0A0C0E',
};

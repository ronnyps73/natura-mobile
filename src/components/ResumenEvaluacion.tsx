// src/components/ResumenEvaluacion.tsx
// Tarjeta "Su evaluación" de un plan guardado: qué marcó el paciente en esa consulta
// (diagnósticos, síntomas, hábitos, factores de riesgo y mental, laboratorios y datos).
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { textosDeSeccion, tituloDePlan } from '../utils/planes';

import { useColores, useEstilos } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
type Props = { evaluacion: any };

function numero(valor: any): string | null {
  const n = typeof valor === 'number' ? valor : parseFloat(valor);
  return Number.isFinite(n) && n > 0 ? String(Math.round(n * 100) / 100) : null;
}

export default function ResumenEvaluacion({ evaluacion }: Props) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const [abierto, setAbierto] = useState(false);
  const ev = evaluacion || {};

  const diagnosticos = textosDeSeccion(ev.diagnostico, 'otra_enfermedad');
  const sintomas = textosDeSeccion(ev.sintomas, 'otra_enfermedad');
  const habitos = textosDeSeccion(ev.habitos, 'otro_habito');
  const emociones = textosDeSeccion(ev.saludMental, 'otro_riesgo');
  const laboratorios = Object.entries(ev.laboratorios || {})
    .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v}`);
  const p = ev.paciente || {};
  const genero = String(p.genero || '').toLowerCase();
  const datos = [
    genero === 'masculino' ? 'Hombre' : genero === 'femenino' ? 'Mujer' : null,
    numero(p.edad) && `${numero(p.edad)} años`,
    numero(p.peso) && `${numero(p.peso)} kg`,
    numero(p.altura) && `${numero(p.altura)} m`,
    p.alergias && `Alergias: ${p.alergias}`,
    p.medicamentos_actuales && `Medicamentos: ${p.medicamentos_actuales}`,
    p.enfermedades_cronicas && `Enfermedades: ${p.enfermedades_cronicas}`,
  ].filter(Boolean) as string[];

  const secciones = [
    { titulo: 'Diagnósticos', items: diagnosticos },
    { titulo: 'Síntomas', items: sintomas },
    { titulo: 'Hábitos', items: habitos },
    { titulo: 'Factores de riesgo y mental', items: emociones },
    { titulo: 'Laboratorios', items: laboratorios },
    { titulo: 'Sus datos', items: datos },
  ].filter((s) => s.items.length > 0);

  const resumen = [
    tituloDePlan(diagnosticos),
    sintomas.length ? `${sintomas.length} ${sintomas.length === 1 ? 'síntoma' : 'síntomas'}` : null,
    habitos.length ? `${habitos.length} ${habitos.length === 1 ? 'hábito' : 'hábitos'}` : null,
  ].filter(Boolean).join(' · ');

  return (
    <View style={styles.tarjeta}>
      <TouchableOpacity
        style={styles.encabezado}
        onPress={() => setAbierto(!abierto)}
        accessibilityRole="button"
        aria-expanded={abierto}
        activeOpacity={0.7}
      >
        <Ionicons name="document-text-outline" size={22} color={pal.enlace} />
        <View style={styles.encabezadoTextos}>
          <Text style={styles.titulo}>Su evaluación</Text>
          <Text style={styles.resumen} numberOfLines={abierto ? undefined : 2}>{resumen}</Text>
        </View>
        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={22} color={pal.textoSuave} />
      </TouchableOpacity>

      {abierto && (
        <View style={styles.contenido}>
          {secciones.length === 0 && (
            <Text style={styles.vacio}>No hay datos de la evaluación guardados para este plan.</Text>
          )}
          {secciones.map((s) => (
            <View key={s.titulo} style={styles.seccion}>
              <Text style={styles.seccionTitulo}>{s.titulo}</Text>
              <Text style={styles.seccionTexto}>{s.items.join(' · ')}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const crearStyles = (pal: Paleta) => StyleSheet.create({
  tarjeta: {
    alignSelf: 'stretch',
    backgroundColor: pal.tarjeta,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: pal.borde,
    marginBottom: 16,
    overflow: 'hidden',
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: pal.acentoSuave,
  },
  encabezadoTextos: { flex: 1, marginHorizontal: 10 },
  titulo: { fontSize: 16, fontWeight: 'bold', color: pal.enlace },
  resumen: { fontSize: 13, color: pal.textoSuave, marginTop: 2, lineHeight: 18 },
  contenido: { paddingHorizontal: 14, paddingBottom: 10, paddingTop: 6 },
  seccion: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: pal.bordeSuave },
  seccionTitulo: { fontSize: 13, fontWeight: 'bold', color: pal.textoMedio, marginBottom: 3 },
  seccionTexto: { fontSize: 14, color: pal.textoSuave, lineHeight: 20 },
  vacio: { fontSize: 14, color: pal.textoTenue, paddingVertical: 8 },
});

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ReportarIAModal from '../../components/ReportarIAModal';
import ResumenEvaluacion from '../../components/ResumenEvaluacion';
import { formatearFecha, tituloDePlan } from '../../utils/planes';
import { textoDeResumen } from '../../services/planDiarioService';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './RecipeResultScreen.styles';
import useRecipeResult from './useRecipeResult';

export default function RecipeResultScreen({ route, navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const result = useRecipeResult(route, navigation);
  const { planGuardado, esPlanGuardado, activeTab, setActiveTab, doubtText, setDoubtText, isLoading, respuestaDuda, reporte, setReporte, recomendacion, isGenerating, guardadoEnPlan, expandedSuplemento, seleccionados, isBuying, planHoy, planId, vieneDeHoy, tabs, enviarDuda, compartirRecomendacion, regenerarRecomendacion, goHome, empezarPlan, esElPlanEnCurso, toggleSuplemento, toggleSeleccion, comprarSuplementos } = result;

  const renderTabContent = () => {
    if (!recomendacion) return null;

    switch (activeTab) {
      case 'Alimentación':
        return (
          <View>
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🌅 MAÑANA</Text>
              <Text style={styles.recipeText}>{recomendacion.alimentacion.manana}</Text>
            </View>

            {recomendacion.alimentacion.tarde && (
              <>
                <View style={styles.divider} />
                <View style={styles.timeSection}>
                  <Text style={styles.timeTitle}>☀️ TARDE</Text>
                  <Text style={styles.recipeText}>{recomendacion.alimentacion.tarde}</Text>
                </View>
              </>
            )}

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🌙 NOCHE</Text>
              <Text style={styles.recipeText}>{recomendacion.alimentacion.noche}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>💡 CONSEJOS</Text>
              {recomendacion.alimentacion.consejos.map((consejo, idx) => (
                <Text key={idx} style={styles.recipeText}>• {consejo}</Text>
              ))}
            </View>
          </View>
        );

      case 'Ejercicios':
        return (
          <View>
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🏃 TIPO DE EJERCICIO</Text>
              <Text style={styles.recipeText}>{recomendacion.ejercicios.tipo}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>📝 DESCRIPCIÓN</Text>
              <Text style={styles.recipeText}>{recomendacion.ejercicios.descripcion}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>⏱️ DURACIÓN</Text>
              <Text style={styles.recipeText}>{recomendacion.ejercicios.duracion}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>📅 FRECUENCIA</Text>
              <Text style={styles.recipeText}>{recomendacion.ejercicios.frecuencia}</Text>
            </View>
          </View>
        );

      case 'Infusiones':
        return (
          <View>
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🌿 NOMBRE</Text>
              <Text style={styles.recipeText}>{recomendacion.remedios.nombre}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🧪 INGREDIENTES</Text>
              {recomendacion.remedios.ingredientes.map((ing, idx) => (
                <Text key={idx} style={styles.recipeText}>• {ing}</Text>
              ))}
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>👨‍🍳 PREPARACIÓN</Text>
              <Text style={styles.recipeText}>{recomendacion.remedios.preparacion}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🌿 CANTIDAD SUGERIDA</Text>
              <Text style={styles.recipeText}>{recomendacion.remedios.dosis}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>⚠️ CONTRAINDICACIONES</Text>
              <Text style={[styles.recipeText, styles.warningText]}>{recomendacion.remedios.contraindicaciones}</Text>
            </View>
          </View>
        );

      case 'Descanso':
        return (
          <View>
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>⏰ HORAS RECOMENDADAS</Text>
              <Text style={styles.recipeText}>{recomendacion.descanso.horas}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>🕑 HORARIO</Text>
              <Text style={styles.recipeText}>{recomendacion.descanso.horario}</Text>
            </View>

            <View style={styles.divider} />
            <View style={styles.timeSection}>
              <Text style={styles.timeTitle}>💤 CONSEJOS</Text>
              {recomendacion.descanso.consejos.map((consejo, idx) => (
                <Text key={idx} style={styles.recipeText}>• {consejo}</Text>
              ))}
            </View>

            {recomendacion.descanso.posicion && (
              <>
                <View style={styles.divider} />
                <View style={styles.timeSection}>
                  <Text style={styles.timeTitle}>🛌 POSICIÓN</Text>
                  <Text style={styles.recipeText}>{recomendacion.descanso.posicion}</Text>
                </View>
              </>
            )}
          </View>
        );

      case 'Suplementos':
        const suplementos = recomendacion.suplementosSugeridos || [];

        if (suplementos.length === 0) {
          return (
            <View style={styles.timeSection}>
              <Text style={styles.recipeText}>
                No encontramos productos sugeridos en este momento.
                Si tienes dudas sobre suplementos, consulta con tu médico.
              </Text>
            </View>
          );
        }

        // Suma total solo de los seleccionados
        const totalEstimado = suplementos
          .filter(s => seleccionados.has(s.nombre))
          .reduce((acc, s) => acc + (s.precio || 0), 0);
        const cantidadSeleccionados = suplementos.filter(s => seleccionados.has(s.nombre)).length;

        return (
          <View>
            {suplementos.map((sup, idx) => {
              const isSelected = seleccionados.has(sup.nombre);
              const isExpanded = expandedSuplemento === sup.nombre;

              return (
                <View
                  key={idx}
                  style={[styles.suplementoCard, !isSelected && styles.suplementoCardDeseleccionado]}
                >
                  <View style={styles.suplementoHeader}>
                    <TouchableOpacity
                      onPress={() => toggleSeleccion(sup.nombre)}
                      activeOpacity={0.7}
                      style={styles.checkboxContainer}
                    >
                      <Ionicons
                        name={isSelected ? 'checkbox' : 'square-outline'}
                        size={24}
                        color={isSelected ? '#7EBAE4' : pal.textoTenue}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() => toggleSeleccion(sup.nombre)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.suplementoNombre, !isSelected && styles.textoDeseleccionado]}>
                        {sup.nombre}
                      </Text>
                      {/* No se muestran las condiciones asociadas al producto: Google Play no permite
                          presentar suplementos como tratamiento de una enfermedad. */}
                    </TouchableOpacity>

                    <View style={styles.suplementoPrecioContainer}>
                      <Text style={[styles.suplementoPrecio, !isSelected && styles.textoDeseleccionado]}>
                        ${sup.precio.toFixed(2)}
                      </Text>
                      <TouchableOpacity onPress={() => toggleSuplemento(sup.nombre)} activeOpacity={0.6}>
                        <Ionicons
                          name={isExpanded ? 'chevron-up' : 'chevron-down'}
                          size={18}
                          color={pal.textoTenue}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {sup.notas && (
                    <View style={styles.notaSuplementoContainer}>
                      <Ionicons name="alert-circle-outline" size={14} color="#B8860B" />
                      <Text style={styles.notaSuplementoText}>{sup.notas}</Text>
                    </View>
                  )}

                  {isExpanded && sup.descripcion && (
                    <View style={styles.suplementoDescripcionContainer}>
                      <Text style={styles.suplementoDescripcionText}>{sup.descripcion}</Text>
                    </View>
                  )}
                </View>
              );
            })}

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>
                Total estimado ({cantidadSeleccionados} {cantidadSeleccionados === 1 ? 'producto' : 'productos'})
              </Text>
              <Text style={styles.totalValue}>${totalEstimado.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              style={[styles.buyButton, (cantidadSeleccionados === 0 || isBuying) && styles.buyButtonDisabled]}
              onPress={comprarSuplementos}
              disabled={cantidadSeleccionados === 0 || isBuying}
              activeOpacity={0.8}
            >
              {isBuying ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Ionicons name="cart-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                  <Text style={styles.buyButtonText}>COMPRAR AHORA</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.disclaimerContainer}>
              <Ionicons name="information-circle-outline" size={16} color="#7EBAE4" />
              <Text style={styles.disclaimerText}>
                Productos de apoyo general al bienestar. No están destinados a diagnosticar, tratar, curar ni prevenir ninguna enfermedad. Consulta con tu médico antes de tomarlos, sobre todo si tomas medicamentos, estás embarazada o tienes una enfermedad crónica. Desmarca los que no quieras antes de comprar.
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  if (isGenerating) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#7EBAE4" />
          <Text style={styles.loadingText}>Generando tu recomendación personalizada...</Text>
          <Text style={styles.loadingSubtext}>
            Estamos analizando tu perfil de salud junto con nuestra guía clínica.{'\n'}Esto puede tomar hasta 1 minuto.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        {esPlanGuardado ? (
          // Plan de "Mi plan": vuelve a la lista
          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Volver a Mi plan"
          >
            <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.homeButton} onPress={goHome}>
            <Ionicons name="home-outline" size={28} color={pal.textoMedio} />
          </TouchableOpacity>
        )}

        <View style={styles.topRightButtons}>
          {!esPlanGuardado && (
            <TouchableOpacity style={styles.topActionButton} onPress={regenerarRecomendacion}>
              <Ionicons name="refresh-outline" size={24} color={pal.textoMedio} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.topActionButton} onPress={compartirRecomendacion}>
            <Ionicons name="share-outline" size={24} color={pal.textoMedio} />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          <Text style={styles.title}>
            SU RECOMENDACIÓN NATURAL{'\n'}NATURMD
          </Text>

          {/* Plan de "Mi plan": fecha y la evaluación que se usó */}
          {esPlanGuardado && (
            <>
              {!!formatearFecha(planGuardado.fecha) && (
                <Text style={styles.fechaPlan}>Plan del {formatearFecha(planGuardado.fecha)}</Text>
              )}
              <ResumenEvaluacion evaluacion={planGuardado.evaluacion} />
            </>
          )}

          {/* Recomendación nueva: avisa que quedó guardada en "Mi plan" */}
          {!esPlanGuardado && guardadoEnPlan && (
            <TouchableOpacity
              style={styles.guardadoAviso}
              onPress={() => navigation.navigate('MiPlan', undefined, { pop: true })}
              accessibilityRole="button"
              accessibilityLabel="Guardado en Mi plan. Ver Mi plan"
              activeOpacity={0.7}
            >
              <Ionicons name="checkmark-circle" size={18} color={pal.exitoTexto} />
              <Text style={styles.guardadoTexto}>Guardado en Mi plan</Text>
              <Text style={styles.guardadoVer}>Ver</Text>
            </TouchableOpacity>
          )}

          {/* Notas adicionales */}
          {recomendacion?.notas && (
            <View style={styles.notaContainer}>
              <Ionicons name="information-circle-outline" size={20} color="#7EBAE4" />
              <Text style={styles.notaText}>{recomendacion.notas}</Text>
            </View>
          )}

          {/* Aviso de IA y opción de reportar (requisitos de Google Play) */}
          <View style={styles.iaAviso}>
            <Text style={styles.iaAvisoText}>
              Generado con inteligencia artificial por NaturMD. Es información general de bienestar, puede contener errores y no reemplaza la consulta con un profesional de la salud.
            </Text>
            <TouchableOpacity
              onPress={() => setReporte({ tipo: 'recomendacion', contenido: JSON.stringify(recomendacion) })}
              accessibilityRole="button"
            >
              <Text style={styles.reportLink}>Reportar esta recomendación</Text>
            </TouchableOpacity>
          </View>

          {/* --- PESTAÑAS (TABS) --- */}
          <View style={styles.tabsContainer}>
            {tabs.map((tab, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* --- CONTENIDO DE LA RECETA --- */}
          <View style={styles.recipeCard}>
            {renderTabContent()}
          </View>

          {/* --- SEGUIR EL PLAN DÍA A DÍA --- */}
          {!!recomendacion && !vieneDeHoy && (
            esElPlanEnCurso && planHoy ? (
              <TouchableOpacity
                style={[styles.planDiarioCaja, styles.planDiarioEnCurso]}
                onPress={() => navigation.navigate('Hoy')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Plan en curso. ${textoDeResumen(planHoy)}. Ver hoy`}
              >
                <Ionicons name="today-outline" size={26} color={pal.enlace} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.planDiarioTitulo}>Está siguiendo este plan</Text>
                  <Text style={styles.planDiarioTexto}>{textoDeResumen(planHoy)}</Text>
                </View>
                <Text style={styles.planDiarioVer}>Hoy ›</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.planDiarioCaja}>
                <Text style={styles.planDiarioTitulo}>📅 Siga su plan día a día</Text>
                <Text style={styles.planDiarioTexto}>
                  Le recordamos sus tomas y cada día le preguntamos cómo se siente. Así ve su avance.
                </Text>
                <TouchableOpacity
                  style={styles.planDiarioBoton}
                  onPress={empezarPlan}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                >
                  <Text style={styles.planDiarioBotonTexto}>EMPEZAR MI PLAN</Text>
                </TouchableOpacity>
              </View>
            )
          )}

          {/* --- CAJA DE DUDAS (CHAT) --- */}
          <View style={styles.chatContainer}>
            <Text style={styles.chatLabel}>💬 ¿Tiene dudas sobre su salud o su plan?</Text>
            <View style={styles.chatInputWrapper}>
              <TextInput
                style={styles.chatInput}
                placeholder="Escriba su duda de salud..."
                placeholderTextColor={pal.textoTenue}
                value={doubtText}
                onChangeText={setDoubtText}
                maxLength={1000}
                editable={!isLoading}
              />
              <TouchableOpacity
                style={[styles.sendButton, (!doubtText.trim() || isLoading) && styles.sendButtonDisabled]}
                onPress={enviarDuda}
                disabled={!doubtText.trim() || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Ionicons name="send" size={20} color="#FFF" />
                )}
              </TouchableOpacity>
            </View>

            {respuestaDuda && (
              <View style={styles.respuestaBox}>
                <Text style={styles.respuestaEtiqueta}>Respuesta generada con IA</Text>
                <Text style={styles.respuestaTexto}>{respuestaDuda}</Text>
                <TouchableOpacity
                  onPress={() => setReporte({ tipo: 'chat', contenido: respuestaDuda })}
                  accessibilityRole="button"
                >
                  <Text style={styles.reportLink}>Reportar esta respuesta</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      <ReportarIAModal
        visible={!!reporte}
        tipo={reporte?.tipo || 'recomendacion'}
        contenido={reporte?.contenido || ''}
        onClose={() => setReporte(null)}
      />
    </SafeAreaView>
  );
}

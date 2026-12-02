import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearPickerStyles, { crearStyles } from './LabValuesScreen.styles';
import useLabValues from './useLabValues';

const WheelPicker = ({
  label,
  unit,
  min,
  max,
  step = 1,
  initialValue,
  onValueChange,
  disabled = false,
}: any) => {
  const pal = useColores();
  const pickerStyles = useEstilos(crearPickerStyles);
  const ITEM_HEIGHT = 60;
  const length = Math.round((max - min) / step) + 1;
  const rawNumbers = Array.from({ length }, (_, i) => Number((min + i * step).toFixed(1)));
  const numbers = ['', ...rawNumbers, ''];
  const scrollViewRef = useRef<ScrollView>(null);
  const [selectedValue, setSelectedValue] = useState(initialValue);
  const [isInitialized, setIsInitialized] = useState(false);

  let initIndex = rawNumbers.findIndex((number) => number === initialValue);
  if (initIndex === -1) initIndex = 0;

  const handleScroll = (event: any) => {
    if (disabled) return;
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const selectedNumber = numbers[index + 1];
    if (selectedNumber !== '' && selectedNumber !== undefined) {
      setSelectedValue(selectedNumber);
      onValueChange(selectedNumber);
    }
  };

  useEffect(() => {
    if (!isInitialized && scrollViewRef.current && initIndex >= 0) {
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          y: initIndex * ITEM_HEIGHT,
          animated: false,
        });
        setIsInitialized(true);
        setSelectedValue(initialValue);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [initIndex, isInitialized, initialValue]);

  const incrementValue = () => {
    if (disabled) return;
    const currentIndex = rawNumbers.findIndex((number) => number === selectedValue);
    if (currentIndex < rawNumbers.length - 1) {
      const newValue = rawNumbers[currentIndex + 1];
      setSelectedValue(newValue);
      onValueChange(newValue);
      scrollViewRef.current?.scrollTo({
        y: (currentIndex + 1) * ITEM_HEIGHT,
        animated: true,
      });
    }
  };

  const decrementValue = () => {
    if (disabled) return;
    const currentIndex = rawNumbers.findIndex((number) => number === selectedValue);
    if (currentIndex > 0) {
      const newValue = rawNumbers[currentIndex - 1];
      setSelectedValue(newValue);
      onValueChange(newValue);
      scrollViewRef.current?.scrollTo({
        y: (currentIndex - 1) * ITEM_HEIGHT,
        animated: true,
      });
    }
  };

  return (
    <View style={pickerStyles.container}>
      <Text style={pickerStyles.label}>
        {label} <Text style={pickerStyles.unit}>({unit})</Text>
      </Text>

      <View style={pickerStyles.valueContainer}>
        <Text style={pickerStyles.selectedValue}>{selectedValue}</Text>
        <Text style={pickerStyles.selectedUnit}>{unit}</Text>
      </View>

      <View style={pickerStyles.wheelContainer}>
        <TouchableOpacity
          style={pickerStyles.arrowButton}
          onPress={decrementValue}
          disabled={disabled}
        >
          <Ionicons name="chevron-up" size={30} color="#4A90E2" />
        </TouchableOpacity>

        <View style={pickerStyles.scrollWrapper}>
          <View style={pickerStyles.selectionBox} pointerEvents="none" />
          <ScrollView
            ref={scrollViewRef}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            onMomentumScrollEnd={handleScroll}
            scrollEnabled={!disabled}
            contentContainerStyle={pickerStyles.scrollContent}
            bounces={false}
            nestedScrollEnabled
            scrollEventThrottle={16}
          >
            {numbers.map((item, index) => (
              <View key={index} style={[pickerStyles.item, { height: ITEM_HEIGHT }]}>
                <Text
                  style={[
                    pickerStyles.itemText,
                    item === '' ? pickerStyles.itemTextEmpty : null,
                    disabled && pickerStyles.itemTextDisabled,
                    item === selectedValue && pickerStyles.itemTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity
          style={pickerStyles.arrowButton}
          onPress={incrementValue}
          disabled={disabled}
        >
          <Ionicons name="chevron-down" size={30} color="#4A90E2" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function LabValuesScreen({ route, navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const lab = useLabValues(route, navigation);

  const renderHeader = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>VALORES DE{'\n'}LABORATORIO</Text>
      <Text style={styles.subtitle}>
        Adjunta una foto de tus análisis o ingresa los valores manualmente
      </Text>

      {lab.imageUri ? (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: lab.imageUri }} style={styles.previewImage} />
          <View style={styles.imageActions}>
            <TouchableOpacity style={styles.imageActionButton} onPress={lab.handleImageOption}>
              <Ionicons name="refresh-circle-outline" size={22} color="#FFF" />
              <Text style={styles.imageActionText}>Cambiar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.imageActionButton, styles.imageActionDelete]}
              onPress={lab.removeImage}
            >
              <Ionicons name="trash-outline" size={22} color="#FFF" />
              <Text style={styles.imageActionText}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.uploadBox}
          activeOpacity={0.7}
          onPress={lab.handleImageOption}
          disabled={lab.loading}
        >
          <Ionicons name="camera-outline" size={50} color="#7EBAE4" />
          <Text style={styles.uploadTitle}>ADJUNTAR FOTO</Text>
          <Text style={styles.uploadSubtitle}>
            Toca para escanear o seleccionar tus análisis
          </Text>
        </TouchableOpacity>
      )}

      {lab.hasSpecificLabs && (
        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>O INGRESO MANUAL</Text>
          <View style={styles.line} />
        </View>
      )}
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footerContainer}>
      {lab.showDiabetes && (
        <>
          <WheelPicker
            label="1. Nivel de Glucosa"
            unit="mg/dL"
            min={60}
            max={300}
            step={1}
            initialValue={110}
            disabled={lab.loading}
            onValueChange={(val: number) => lab.setLabData({ ...lab.labData, glucosa: val })}
          />
          <WheelPicker
            label="2. Hemoglobina Glicosilada"
            unit="%"
            min={4}
            max={15}
            step={0.1}
            initialValue={6.5}
            disabled={lab.loading}
            onValueChange={(val: number) => lab.setLabData({ ...lab.labData, hemoglobina: val })}
          />
        </>
      )}

      {lab.showHipertension && (
        <>
          <WheelPicker
            label="Presión Sistólica"
            unit="mmHg"
            min={90}
            max={200}
            step={1}
            initialValue={120}
            disabled={lab.loading}
            onValueChange={(val: number) => lab.setLabData({ ...lab.labData, sistolica: val })}
          />
          <WheelPicker
            label="Presión Diastólica"
            unit="mmHg"
            min={60}
            max={130}
            step={1}
            initialValue={80}
            disabled={lab.loading}
            onValueChange={(val: number) => lab.setLabData({ ...lab.labData, diastolica: val })}
          />
        </>
      )}

      {lab.showColesterol && (
        <WheelPicker
          label="Colesterol Total"
          unit="mg/dL"
          min={100}
          max={400}
          step={1}
          initialValue={200}
          disabled={lab.loading}
          onValueChange={(val: number) => lab.setLabData({ ...lab.labData, colesterol: val })}
        />
      )}

      <View style={{ height: 20 }} />

      <TouchableOpacity
        style={[
          styles.continueButton,
          (lab.loading || lab.uploadingFiles) && styles.disabledButton,
        ]}
        onPress={lab.handleContinue}
        disabled={lab.loading || lab.uploadingFiles}
      >
        {lab.loading || lab.uploadingFiles ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#FFF" size="small" />
            <Text style={styles.loadingText}>
              {lab.uploadingFiles ? 'Subiendo imagen...' : 'Guardando...'}
            </Text>
          </View>
        ) : (
          <Text style={styles.continueButtonText}>
            {lab.imageUri || Object.keys(lab.labData).length > 0
              ? 'CONTINUAR A HÁBITOS'
              : 'SALTAR'}
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.progressContainer}>
        <View style={styles.progressDot} />
        <View style={styles.progressLine} />
        <View style={styles.progressDot} />
        <View style={styles.progressLine} />
        <View style={styles.progressDot} />
        <View style={styles.progressLine} />
        <View style={[styles.progressDot, styles.progressDotActive]} />
        <Text style={styles.progressText}>Laboratorio</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={lab.loading || lab.uploadingFiles}
        >
          <Ionicons name="arrow-back" size={32} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={[]}
        keyExtractor={() => 'main'}
        renderItem={null}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.flatListContent}
        showsVerticalScrollIndicator={false}
        bounces
        scrollEventThrottle={16}
      />
    </SafeAreaView>
  );
}

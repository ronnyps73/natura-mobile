import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DismissKeyboard from '../../components/DismissKeyboard';
import BarraInferior from '../../components/BarraInferior';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './ProfileSetupScreen.styles';
import useProfileSetup from './useProfileSetup';

export default function ProfileSetupScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const profile = useProfileSetup(navigation);

  if (profile.isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7EBAE4" />
          <Text style={styles.loadingText}>Verificando tu perfil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topDecoration} />

      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={pal.textoMedio} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topSection}>
          <View style={styles.header}>
            <Text style={styles.brandText}>NaturMD</Text>
            <Text style={styles.subtitle}>
              {profile.tienePerfilCompleto
                ? '¡Bienvenido de vuelta! Tu perfil está listo'
                : 'Ayúdenos a personalizar su plan'}
            </Text>
          </View>

          <View style={styles.genderContainer}>
            <TouchableOpacity
              style={[
                styles.genderButton,
                styles.maleButton,
                profile.selectedGender === 'MASCULINO' && styles.selectedButton,
              ]}
              onPress={() => profile.handleGenderSelect('MASCULINO')}
            >
              <Text style={styles.genderText}>👨 SOY HOMBRE</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.genderButton,
                styles.femaleButton,
                profile.selectedGender === 'FEMENINO' && styles.selectedButton,
              ]}
              onPress={() => profile.handleGenderSelect('FEMENINO')}
            >
              <Text style={styles.genderText}>👩 SOY MUJER</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.spacer} />

        <TouchableOpacity style={styles.continueButton} onPress={profile.handleContinue}>
          <Text style={styles.continueButtonText}>
            {profile.tienePerfilCompleto ? 'CONTINUAR' : 'CONTINUAR'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <BarraInferior actual="consulta" navigation={navigation} />

      <Modal
        animationType="fade"
        transparent={true}
        visible={profile.isModalVisible}
        onRequestClose={() => profile.setModalVisible(false)}
      >
        <DismissKeyboard>
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalContent}>
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => profile.setModalVisible(false)}
              >
                <Ionicons name="close" size={26} color={pal.textoSuave} />
              </TouchableOpacity>

              <Text style={styles.modalTitle}>Tus datos físicos</Text>
              <Text style={styles.modalSubtitle}>
                Esta información es vital para personalizar tu plan.
              </Text>

              <View style={{ width: '100%' }}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Nombre completo</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej: Juan Pérez"
                    value={profile.nombre}
                    onChangeText={profile.setNombre}
                  />
                </View>

                <View style={styles.row}>
                  <View style={[styles.inputGroup, styles.halfInput]}>
                    <Text style={styles.label}>Edad (años)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: 26"
                      keyboardType="numeric"
                      value={profile.edad}
                      onChangeText={profile.setEdad}
                    />
                  </View>

                  <View style={[styles.inputGroup, styles.halfInput]}>
                    <Text style={styles.label}>Peso (kg)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: 70.5"
                      keyboardType="numeric"
                      value={profile.peso}
                      onChangeText={profile.setPeso}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Altura (metros)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej: 1.75"
                    keyboardType="numeric"
                    value={profile.altura}
                    onChangeText={profile.setAltura}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.saveModalButton}
                onPress={profile.handleSaveProfile}
                disabled={profile.loading}
              >
                {profile.loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveModalButtonText}>GUARDAR DATOS</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </DismissKeyboard>
      </Modal>
    </SafeAreaView>
  );
}

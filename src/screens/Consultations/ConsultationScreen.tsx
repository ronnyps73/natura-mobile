import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BarraInferior from '../../components/BarraInferior';
import { useColores, useEstilos } from '../../theme/ThemeContext';
import crearStyles from './ConsultationScreen.styles';
import DataModal from './DataModal/DataModal';
import useConsultations from './useConsultations';

export default function ConsultationScreen({ navigation }: any) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const profile = useConsultations(navigation);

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
              {profile.isCompleteProfile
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
            {profile.isCompleteProfile ? 'CONTINUAR' : 'CONTINUAR'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <BarraInferior actual="consulta" navigation={navigation} />

      <DataModal
        visible={profile.visible && !profile.isLoadingData}
        paciente={profile.paciente}
        setVisible={profile.setVisible}
        onProfileSaved={profile.loadProfile}
      />

      {profile.isLoadingData && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#7EBAE4" />
        </View>
      )}
    </SafeAreaView>
  );
}

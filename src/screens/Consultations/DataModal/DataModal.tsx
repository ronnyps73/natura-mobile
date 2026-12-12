import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CampoFecha from '../../../components/CampoFecha';
import DismissKeyboard from '../../../components/DismissKeyboard';
import ErrorBanner from '../../../components/ErrorBanner';
import { useColores, useEstilos } from '../../../theme/ThemeContext';
import type { UpdatePacienteRequest } from '../../../interfaces/api';
import crearStyles from './DataModal.styles';
import useDataModal from './useDataModal';

interface DataModalProps {
  visible: boolean;
  paciente: UpdatePacienteRequest;
  setVisible: (visible: boolean) => void;
  onProfileSaved: () => Promise<void>;
}

export default function DataModal({
  visible,
  paciente,
  setVisible,
  onProfileSaved,
}: DataModalProps) {
  const pal = useColores();
  const styles = useEstilos(crearStyles);
  const dataModal = useDataModal(paciente, setVisible, onProfileSaved);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={dataModal.onClose}
    >
      <DismissKeyboard>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeModalButton} onPress={dataModal.onClose}>
              <Ionicons name="close" size={26} color={pal.textoSuave} />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Tus datos físicos</Text>
            <Text style={styles.modalSubtitle}>
              Esta información es vital para personalizar tu plan.
            </Text>
            {dataModal.errores.genero.length > 0 ? (
              <Text style={styles.fieldError}>{dataModal.errores.genero.join('\n')}</Text>
            ) : null}

            <View style={{ width: '100%' }}>
              <ErrorBanner messages={dataModal.errores.general} />
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nombre completo</Text>
                <TextInput
                  style={[
                    styles.input,
                    dataModal.errores.nombre.length > 0 && styles.inputError,
                  ]}
                  placeholder="Ej: Juan Pérez"
                  value={dataModal.pacienteForm.nombre}
                  onChangeText={(value) => dataModal.cambiar('nombre', value)}
                />
                {dataModal.errores.nombre.length > 0 ? (
                  <Text style={styles.fieldError}>{dataModal.errores.nombre.join('\n')}</Text>
                ) : null}
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfInput]}>
                  <Text style={styles.label}>Fecha de nacimiento</Text>
                  <CampoFecha
                    value={dataModal.pacienteForm.fechaNacimiento}
                    onChange={(value) => dataModal.cambiar('fechaNacimiento', value)}
                    editable={!dataModal.loading}
                    error={dataModal.errores.fechaNacimiento.length > 0}
                  />
                  {dataModal.errores.fechaNacimiento.length > 0 ? (
                    <Text style={styles.fieldError}>
                      {dataModal.errores.fechaNacimiento.join('\n')}
                    </Text>
                  ) : null}
                </View>

                <View style={[styles.inputGroup, styles.halfInput]}>
                  <Text style={styles.label}>Peso (kg)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      dataModal.errores.peso.length > 0 && styles.inputError,
                    ]}
                    placeholder="Ej: 70.5"
                    keyboardType="numeric"
                    value={dataModal.pacienteForm.peso}
                    onChangeText={(value) => dataModal.cambiar('peso', value)}
                  />
                  {dataModal.errores.peso.length > 0 ? (
                    <Text style={styles.fieldError}>{dataModal.errores.peso.join('\n')}</Text>
                  ) : null}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Altura (centímetros)</Text>
                <TextInput
                  style={[
                    styles.input,
                    dataModal.errores.altura.length > 0 && styles.inputError,
                  ]}
                  placeholder="Ej: 165"
                  keyboardType="numeric"
                  value={dataModal.pacienteForm.altura}
                  onChangeText={(value) => dataModal.cambiar('altura', value)}
                />
                {dataModal.errores.altura.length > 0 ? (
                  <Text style={styles.fieldError}>{dataModal.errores.altura.join('\n')}</Text>
                ) : null}
              </View>
            </View>

            <TouchableOpacity
              style={styles.saveModalButton}
              onPress={dataModal.handleSaveProfile}
              disabled={dataModal.loading}
            >
              {dataModal.loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.saveModalButtonText}>GUARDAR DATOS</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </DismissKeyboard>
    </Modal>
  );
}

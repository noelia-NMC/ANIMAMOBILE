import React, { useState } from 'react';
import {
  Platform,
  Alert,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  View
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons, Feather } from '@expo/vector-icons';
import { actualizarPerfilMascota, eliminarPerfilMascota } from '../../services/perfilMascotaService';

import {
  ScreenContainer,
  FormContainer,
  Label,
  InputContainer,
  Input,
  TextArea,
  StyledButton,
  ButtonText,
  AvatarContainer,
  AvatarImage,
  AvatarPlaceholder,
  EditIconCircle
} from '../../styles/ProfileStyles';

const EditPetProfileScreen = ({ route, navigation }) => {
  const { mascota } = route.params;

  const initialDate = mascota?.fecha_nacimiento
    ? new Date(mascota.fecha_nacimiento)
    : new Date();

  const [formData, setFormData] = useState({
    ...mascota,
    nombre: mascota?.nombre || '',
    especie: mascota?.especie || 'canino',
    genero: mascota?.genero || '',
    raza: mascota?.raza || '',
    collar_id: mascota?.collar_id || '',
    notas_adicionales: mascota?.notas_adicionales || '',
    foto_url: mascota?.foto_url || '',
    fecha_nacimiento: initialDate
  });

  const [newImage, setNewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (!selectedDate) return;

    setFormData((prev) => ({
      ...prev,
      fecha_nacimiento: selectedDate
    }));

    if (Platform.OS === 'ios') setShowDatePicker(false);
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permiso requerido',
          'Necesitas permitir acceso a tu galería para cambiar la foto.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7
      });

      if (!result.canceled && result.assets?.length > 0) {
        setNewImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const formatDate = (dateObj) => {
    try {
      return dateObj?.toLocaleDateString() || '';
    } catch {
      return '';
    }
  };

  const setEspecie = (value) => {
    if (value === 'felino') {
      setFormData((prev) => ({
        ...prev,
        especie: value,
        collar_id: ''
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        especie: value
      }));
    }
  };

  const getErrorMessage = (error) => {
    if (!error) return 'No se pudo actualizar la mascota.';
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error) return error.error;
    return 'No se pudo actualizar la mascota.';
  };

  const validarFormulario = () => {
    if (!String(formData.nombre || '').trim()) {
      Alert.alert('Campo obligatorio', 'Debes ingresar el nombre de la mascota.');
      return false;
    }

    if (!String(formData.especie || '').trim()) {
      Alert.alert('Campo obligatorio', 'Debes seleccionar la especie.');
      return false;
    }

    if (!formData.fecha_nacimiento) {
      Alert.alert('Campo obligatorio', 'Debes seleccionar la fecha de nacimiento.');
      return false;
    }

    if (!String(formData.genero || '').trim()) {
      Alert.alert('Campo obligatorio', 'Debes seleccionar el género.');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validarFormulario()) return;

    setLoading(true);
    Keyboard.dismiss();

    try {
      const data = new FormData();

      const finalCollarId =
        formData.especie === 'canino'
          ? String(formData.collar_id || '').trim().toUpperCase()
          : '';

      data.append('nombre', String(formData.nombre || '').trim());
      data.append('especie', String(formData.especie || '').trim().toLowerCase());
      data.append('raza', String(formData.raza || '').trim());
      data.append('genero', String(formData.genero || '').trim());
      data.append(
        'fecha_nacimiento',
        formData.fecha_nacimiento instanceof Date
          ? formData.fecha_nacimiento.toISOString().split('T')[0]
          : String(formData.fecha_nacimiento)
      );
      data.append('notas_adicionales', String(formData.notas_adicionales || '').trim());
      data.append('collar_id', finalCollarId);

      if (newImage) {
        const uri = newImage.uri;
        const uriParts = uri.split('.');
        const fileType = uriParts[uriParts.length - 1] || 'jpg';

        data.append('foto_file', {
          uri,
          name: `photo.${fileType}`,
          type: `image/${fileType}`
        });
      } else {
        data.append('foto_url', formData.foto_url || '');
      }

      await actualizarPerfilMascota(mascota.id, data);

      Alert.alert(
        'Cambios guardados ✅',
        `El perfil de ${String(formData.nombre || 'tu mascota').trim()} se actualizó correctamente.`,
        [
          {
            text: 'Aceptar',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      const msg = getErrorMessage(error);
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Eliminar mascota',
      `¿Estás segura de eliminar a ${formData.nombre || 'esta mascota'}?\n\nEsta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: handleDelete
        }
      ]
    );
  };

  const handleDelete = async () => {
    setDeleting(true);
    Keyboard.dismiss();

    try {
      await eliminarPerfilMascota(mascota.id);

      Alert.alert(
        'Mascota eliminada ✅',
        'El registro fue eliminado correctamente.',
        [{ text: 'Aceptar', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      const msg = getErrorMessage(error);
      Alert.alert('Error', msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScreenContainer contentContainerStyle={{ paddingBottom: 80 }}>
          <FormContainer>
            <AvatarContainer onPress={pickImage}>
              {newImage?.uri || formData.foto_url ? (
                <AvatarImage source={{ uri: newImage?.uri || formData.foto_url }} />
              ) : (
                <AvatarPlaceholder>
                  <Ionicons name="image-outline" size={50} color="#a0aec0" />
                </AvatarPlaceholder>
              )}
              <EditIconCircle>
                <Feather name="camera" size={20} color="#42a8a1" />
              </EditIconCircle>
            </AvatarContainer>

            <Label>Especie</Label>
            <View style={styles.speciesRow}>
              <TouchableOpacity
                onPress={() => setEspecie('canino')}
                style={[
                  styles.speciesButton,
                  formData.especie === 'canino' && styles.speciesButtonActive
                ]}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="paw"
                  size={20}
                  color={formData.especie === 'canino' ? '#2d6e68' : '#718096'}
                />
                <Text
                  style={[
                    styles.speciesText,
                    formData.especie === 'canino' && styles.speciesTextActive
                  ]}
                >
                  Perro
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setEspecie('felino')}
                style={[
                  styles.speciesButton,
                  formData.especie === 'felino' && styles.speciesButtonActive
                ]}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="logo-octocat"
                  size={20}
                  color={formData.especie === 'felino' ? '#2d6e68' : '#718096'}
                />
                <Text
                  style={[
                    styles.speciesText,
                    formData.especie === 'felino' && styles.speciesTextActive
                  ]}
                >
                  Gato
                </Text>
              </TouchableOpacity>
            </View>

            <Label>Nombre</Label>
            <InputContainer>
              <Ionicons name="paw-outline" size={22} color="#718096" />
              <Input
                value={formData.nombre || ''}
                onChangeText={(v) => handleChange('nombre', v)}
                placeholder="Nombre de la mascota"
              />
            </InputContainer>

            <Label>Raza (opcional)</Label>
            <InputContainer>
              <Ionicons name="leaf-outline" size={22} color="#718096" />
              <Input
                value={formData.raza || ''}
                onChangeText={(v) => handleChange('raza', v)}
                placeholder="Raza"
              />
            </InputContainer>

            <Label>Género</Label>
            <View style={styles.genderRow}>
              <TouchableOpacity
                onPress={() => handleChange('genero', 'Macho')}
                style={[styles.genderChip, formData.genero === 'Macho' && styles.genderChipActive]}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.genderChipText,
                    formData.genero === 'Macho' && styles.genderChipTextActive
                  ]}
                >
                  Macho
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleChange('genero', 'Hembra')}
                style={[styles.genderChip, formData.genero === 'Hembra' && styles.genderChipActive]}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.genderChipText,
                    formData.genero === 'Hembra' && styles.genderChipTextActive
                  ]}
                >
                  Hembra
                </Text>
              </TouchableOpacity>
            </View>

            <Label>Fecha de nacimiento</Label>
            <TouchableOpacity
              onPress={() => {
                Keyboard.dismiss();
                setShowDatePicker(true);
              }}
              style={styles.datePickerButton}
              activeOpacity={0.85}
            >
              <Ionicons name="calendar-outline" size={22} color="#718096" />
              <Text style={styles.datePickerText}>{formatDate(formData.fecha_nacimiento)}</Text>
              <Ionicons name="chevron-down" size={18} color="#718096" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>

            {showDatePicker && (
              <View style={{ marginBottom: 16 }}>
                <DateTimePicker
                  value={formData.fecha_nacimiento || new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                />
              </View>
            )}

            {formData.especie === 'canino' && (
              <>
                <Label>Identificador del collar (opcional)</Label>
                <InputContainer>
                  <Ionicons name="hardware-chip-outline" size={22} color="#718096" />
                  <Input
                    value={formData.collar_id || ''}
                    onChangeText={(v) => handleChange('collar_id', String(v || '').toUpperCase())}
                    placeholder="Ej.: ANIMA-ABC123"
                    autoCapitalize="characters"
                  />
                </InputContainer>

                <Text style={styles.collarHint}>
                  Si escribes un código, debe existir y haber sido asignado por una clínica.
                </Text>
              </>
            )}

            <Label>Notas adicionales</Label>
            <InputContainer style={{ alignItems: 'flex-start', paddingTop: 14 }}>
              <Feather name="clipboard" size={22} color="#718096" style={{ marginTop: 2 }} />
              <TextArea
                multiline
                value={formData.notas_adicionales || ''}
                onChangeText={(v) => handleChange('notas_adicionales', v)}
                placeholder="Alergias, comportamiento, etc."
              />
            </InputContainer>

            {loading ? (
              <ActivityIndicator size="large" color="#42a8a1" />
            ) : (
              <StyledButton onPress={handleSave} activeOpacity={0.9}>
                <Feather name="save" size={20} color="#fff" />
                <ButtonText>Guardar cambios</ButtonText>
              </StyledButton>
            )}

            <TouchableOpacity
              onPress={confirmDelete}
              disabled={deleting || loading}
              activeOpacity={0.9}
              style={[styles.deleteButton, (deleting || loading) && { opacity: 0.6 }]}
            >
              {deleting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Feather name="trash-2" size={18} color="#fff" />
                  <Text style={styles.deleteText}>Eliminar mascota</Text>
                </>
              )}
            </TouchableOpacity>
          </FormContainer>
        </ScreenContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  speciesRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 16
  },
  speciesButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#edf2f7',
    backgroundColor: '#ffffff'
  },
  speciesButtonActive: {
    borderColor: '#42a8a1',
    backgroundColor: 'rgba(66,168,161,0.10)'
  },
  speciesText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4a5568'
  },
  speciesTextActive: {
    color: '#2d6e68'
  },

  genderRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    marginBottom: 16
  },
  genderChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#edf2f7',
    backgroundColor: '#ffffff',
    alignItems: 'center'
  },
  genderChipActive: {
    borderColor: '#42a8a1',
    backgroundColor: 'rgba(66,168,161,0.10)'
  },
  genderChipText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4a5568'
  },
  genderChipTextActive: {
    color: '#2d6e68'
  },

  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#edf2f7',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 8,
    marginBottom: 16
  },
  datePickerText: {
    fontSize: 16,
    color: '#1a202c',
    marginLeft: 12
  },

  collarHint: {
    marginTop: -6,
    marginBottom: 16,
    color: '#718096',
    fontSize: 13,
    lineHeight: 18
  },

  deleteButton: {
    marginTop: 14,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#e11d48',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  deleteText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  }
});

export default EditPetProfileScreen;
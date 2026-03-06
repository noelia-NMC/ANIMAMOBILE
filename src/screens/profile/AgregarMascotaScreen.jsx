import React, { useState } from 'react';
import {
  View,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Text,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { registrarPerfilMascota } from '../../services/perfilMascotaService';

import {
  ScreenContainer,
  HeaderContainer,
  Title,
  Subtitle,
  FormSection,
  Label,
  InputContainer,
  Input,
  PickerContainer,
  SpeciesSelector,
  SpeciesButton,
  SpeciesText,
  SubmitButton,
  SubmitButtonGradient,
  SubmitButtonText,
  DatePressable,
  CollarTitle,
  CollarSection
} from '../../styles/RegistroMascotaStyles';

const AgregarMascotaScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    especie: 'canino',
    raza: '',
    fecha_nacimiento: '',
    genero: '',
    collar_id: '',
  });

  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [fechaDate, setFechaDate] = useState(null);

  const formatDateYYYYMMDD = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const setEspecie = (value) => {
    if (value === 'felino') {
      setFormData((prev) => ({
        ...prev,
        especie: value,
        collar_id: '',
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        especie: value,
      }));
    }
  };

  const openDatePicker = () => {
    Keyboard.dismiss();
    setShowDatePicker(true);
  };

  const onChangeDate = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (!selectedDate) return;

    setFechaDate(selectedDate);
    handleChange('fecha_nacimiento', formatDateYYYYMMDD(selectedDate));

    if (Platform.OS === 'ios') {
      setShowDatePicker(false);
    }
  };

  const getErrorMessage = (error) => {
    if (!error) return 'No se pudo registrar la mascota.';
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error) return error.error;
    return 'No se pudo registrar la mascota.';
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

    if (!String(formData.fecha_nacimiento || '').trim()) {
      Alert.alert('Campo obligatorio', 'Debes seleccionar la fecha de nacimiento.');
      return false;
    }

    if (!String(formData.genero || '').trim()) {
      Alert.alert('Campo obligatorio', 'Debes seleccionar el género.');
      return false;
    }

    return true;
  };

  const handleRegistro = async () => {
    if (!validarFormulario()) return;

    setLoading(true);
    Keyboard.dismiss();

    try {
      const finalCollarId =
        formData.especie === 'canino'
          ? String(formData.collar_id || '').trim().toUpperCase()
          : null;

      const datosMascota = {
        nombre: String(formData.nombre || '').trim(),
        especie: String(formData.especie || '').trim().toLowerCase(),
        raza: String(formData.raza || '').trim(),
        fecha_nacimiento: String(formData.fecha_nacimiento || '').trim(),
        genero: String(formData.genero || '').trim(),
        collar_id: finalCollarId,
      };

      await registrarPerfilMascota(datosMascota);

      Alert.alert(
        'Mascota añadida',
        `¡Listo! ${String(formData.nombre || '').trim()} fue agregada correctamente a ANIMA.`,
        [
          {
            text: 'Aceptar',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      const msg = getErrorMessage(error);
      Alert.alert('Error de registro', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScreenContainer>
          <HeaderContainer>
            <Subtitle>Completa el perfil de tu nueva mascota.</Subtitle>
          </HeaderContainer>

          <FormSection>
            <Label>¿Es un perro o un gato?</Label>
            <SpeciesSelector>
              <SpeciesButton
                isActive={formData.especie === 'canino'}
                onPress={() => setEspecie('canino')}
              >
                <Ionicons
                  name="paw"
                  size={22}
                  color={formData.especie === 'canino' ? '#2d6e68' : '#4b5563'}
                />
                <SpeciesText isActive={formData.especie === 'canino'}>
                  Perro
                </SpeciesText>
              </SpeciesButton>

              <SpeciesButton
                isActive={formData.especie === 'felino'}
                onPress={() => setEspecie('felino')}
              >
                <Ionicons
                  name="logo-octocat"
                  size={22}
                  color={formData.especie === 'felino' ? '#2d6e68' : '#4b5563'}
                />
                <SpeciesText isActive={formData.especie === 'felino'}>
                  Gato
                </SpeciesText>
              </SpeciesButton>
            </SpeciesSelector>
          </FormSection>

          <FormSection>
            <Label>Nombre de tu mascota</Label>
            <InputContainer>
              <Ionicons
                name="paw-outline"
                size={20}
                color="#9ca3af"
                style={{ marginRight: 10 }}
              />
              <Input
                placeholder="Ej.: Rocky, Luna…"
                value={formData.nombre}
                onChangeText={(v) => handleChange('nombre', v)}
                returnKeyType="next"
              />
            </InputContainer>
          </FormSection>

          <FormSection>
            <Label>Raza (opcional)</Label>
            <InputContainer>
              <Ionicons
                name="leaf-outline"
                size={20}
                color="#9ca3af"
                style={{ marginRight: 10 }}
              />
              <Input
                placeholder="Ej.: Pug, Siamés…"
                value={formData.raza}
                onChangeText={(v) => handleChange('raza', v)}
                returnKeyType="next"
              />
            </InputContainer>
          </FormSection>

          <FormSection>
            <Label>Fecha de nacimiento</Label>

            <DatePressable onPress={openDatePicker}>
              <InputContainer pointerEvents="none">
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color="#9ca3af"
                  style={{ marginRight: 10 }}
                />
                <Input
                  placeholder="Selecciona una fecha"
                  value={formData.fecha_nacimiento}
                  editable={false}
                />
                <Ionicons name="chevron-down" size={18} color="#9ca3af" />
              </InputContainer>
            </DatePressable>

            {showDatePicker && (
              <View style={{ marginTop: 10 }}>
                <DateTimePicker
                  value={fechaDate || new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onChangeDate}
                  maximumDate={new Date()}
                />
              </View>
            )}
          </FormSection>

          <FormSection>
            <Label>Género</Label>
            <PickerContainer>
              <Picker
                selectedValue={formData.genero}
                onValueChange={(value) => handleChange('genero', value)}
                style={{ height: 52, width: '100%' }}
              >
                <Picker.Item label="Selecciona su género…" value="" />
                <Picker.Item label="Macho" value="Macho" />
                <Picker.Item label="Hembra" value="Hembra" />
              </Picker>
            </PickerContainer>
          </FormSection>

          {formData.especie === 'canino' && (
            <>
              <FormSection>
                <CollarSection>
                <CollarTitle>Vincular collar (opcional)</CollarTitle>
                <InputContainer>
                  <Ionicons name="hardware-chip-outline" size={22} color="#718096" />
                  <Input
                    value={formData.collar_id || ''}
                    onChangeText={(v) =>
                      handleChange('collar_id', String(v || '').toUpperCase())
                    }
                    placeholder="Ej.: ANIMA-ABC123"
                    autoCapitalize="characters"
                  />
                </InputContainer>

                <Text style={{ ...styles.collarHint, textAlign: 'center' }}>
                  Si ingresas un código, debe existir y haber sido asignado por una clínica.
                  Si no tienes un collar ahora, puedes vincularlo más adelante.
                </Text>
                </CollarSection>
              </FormSection>
            </>
          )}

          <SubmitButton onPress={handleRegistro} disabled={loading}>
            <SubmitButtonGradient colors={['#5dc1b9', '#42a8a1']}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="add-circle-outline" size={20} color="#fff" />
                  <SubmitButtonText>Añadir mascota</SubmitButtonText>
                </>
              )}
            </SubmitButtonGradient>
          </SubmitButton>
        </ScreenContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = {
  collarHint: {
    marginTop: 8,
    color: '#718096',
    fontSize: 13,
    lineHeight: 18,
  },
};

export default AgregarMascotaScreen;
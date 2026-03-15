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
import { useTranslation } from 'react-i18next';
import { registrarPerfilMascota } from '../../services/perfilMascotaService';
import { useSettings } from '../../context/SettingsContext';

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
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings?.theme === 'dark';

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
    if (!error) return t('agregarMascota.alerts.registerErrorMessage');
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error) return error.error;
    return t('agregarMascota.alerts.registerErrorMessage');
  };

  const validarFormulario = () => {
    if (!String(formData.nombre || '').trim()) {
      Alert.alert(
        t('agregarMascota.alerts.requiredFieldTitle'),
        t('agregarMascota.alerts.nameRequired')
      );
      return false;
    }

    if (!String(formData.especie || '').trim()) {
      Alert.alert(
        t('agregarMascota.alerts.requiredFieldTitle'),
        t('agregarMascota.alerts.speciesRequired')
      );
      return false;
    }

    if (!String(formData.fecha_nacimiento || '').trim()) {
      Alert.alert(
        t('agregarMascota.alerts.requiredFieldTitle'),
        t('agregarMascota.alerts.birthDateRequired')
      );
      return false;
    }

    if (!String(formData.genero || '').trim()) {
      Alert.alert(
        t('agregarMascota.alerts.requiredFieldTitle'),
        t('agregarMascota.alerts.genderRequired')
      );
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
        t('agregarMascota.alerts.addedTitle'),
        t('agregarMascota.alerts.addedMessage', { nombre: String(formData.nombre || '').trim() }),
        [
          {
            text: t('agregarMascota.alerts.accept'),
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      const msg = getErrorMessage(error);
      Alert.alert(t('agregarMascota.alerts.registerErrorTitle'), msg);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    collarHint: {
      marginTop: 8,
      color: isDark ? '#94a3b8' : '#718096',
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScreenContainer $isDark={isDark}>
          <HeaderContainer>
            <Subtitle $isDark={isDark}>{t('agregarMascota.subtitle')}</Subtitle>
          </HeaderContainer>

          <FormSection>
            <Label $isDark={isDark}>{t('agregarMascota.speciesQuestion')}</Label>
            <SpeciesSelector>
              <SpeciesButton
                isActive={formData.especie === 'canino'}
                $isDark={isDark}
                onPress={() => setEspecie('canino')}
              >
                <Ionicons
                  name="paw"
                  size={22}
                  color={formData.especie === 'canino' ? '#2d6e68' : isDark ? '#94a3b8' : '#4b5563'}
                />
                <SpeciesText isActive={formData.especie === 'canino'} $isDark={isDark}>
                  {t('agregarMascota.species.dog')}
                </SpeciesText>
              </SpeciesButton>

              <SpeciesButton
                isActive={formData.especie === 'felino'}
                $isDark={isDark}
                onPress={() => setEspecie('felino')}
              >
                <Ionicons
                  name="logo-octocat"
                  size={22}
                  color={formData.especie === 'felino' ? '#2d6e68' : isDark ? '#94a3b8' : '#4b5563'}
                />
                <SpeciesText isActive={formData.especie === 'felino'} $isDark={isDark}>
                  {t('agregarMascota.species.cat')}
                </SpeciesText>
              </SpeciesButton>
            </SpeciesSelector>
          </FormSection>

          <FormSection>
            <Label $isDark={isDark}>{t('agregarMascota.name')}</Label>
            <InputContainer $isDark={isDark}>
              <Ionicons
                name="paw-outline"
                size={20}
                color={isDark ? '#94a3b8' : '#9ca3af'}
                style={{ marginRight: 10 }}
              />
              <Input
                $isDark={isDark}
                placeholder={t('agregarMascota.namePlaceholder')}
                value={formData.nombre}
                onChangeText={(v) => handleChange('nombre', v)}
                returnKeyType="next"
              />
            </InputContainer>
          </FormSection>

          <FormSection>
            <Label $isDark={isDark}>{t('agregarMascota.breed')}</Label>
            <InputContainer $isDark={isDark}>
              <Ionicons
                name="leaf-outline"
                size={20}
                color={isDark ? '#94a3b8' : '#9ca3af'}
                style={{ marginRight: 10 }}
              />
              <Input
                $isDark={isDark}
                placeholder={t('agregarMascota.breedPlaceholder')}
                value={formData.raza}
                onChangeText={(v) => handleChange('raza', v)}
                returnKeyType="next"
              />
            </InputContainer>
          </FormSection>

          <FormSection>
            <Label $isDark={isDark}>{t('agregarMascota.birthDate')}</Label>

            <DatePressable onPress={openDatePicker}>
              <InputContainer $isDark={isDark} pointerEvents="none">
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={isDark ? '#94a3b8' : '#9ca3af'}
                  style={{ marginRight: 10 }}
                />
                <Input
                  $isDark={isDark}
                  placeholder={t('agregarMascota.birthDatePlaceholder')}
                  value={formData.fecha_nacimiento}
                  editable={false}
                />
                <Ionicons name="chevron-down" size={18} color={isDark ? '#94a3b8' : '#9ca3af'} />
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
            <Label $isDark={isDark}>{t('agregarMascota.gender')}</Label>
            <PickerContainer $isDark={isDark}>
              <Picker
                selectedValue={formData.genero}
                onValueChange={(value) => handleChange('genero', value)}
                style={{
                  height: 52,
                  width: '100%',
                  color: isDark ? '#f1f5f9' : '#1f2937',
                  backgroundColor: isDark ? '#1e293b' : '#ffffff',
                }}
                dropdownIconColor={isDark ? '#f1f5f9' : '#1f2937'}
              >
                <Picker.Item label={t('agregarMascota.genderPlaceholder')} value="" />
                <Picker.Item label={t('agregarMascota.genderMale')} value="Macho" />
                <Picker.Item label={t('agregarMascota.genderFemale')} value="Hembra" />
              </Picker>
            </PickerContainer>
          </FormSection>

          {formData.especie === 'canino' && (
            <FormSection>
              <CollarSection $isDark={isDark}>
                <CollarTitle $isDark={isDark}>{t('agregarMascota.collarTitle')}</CollarTitle>
                <InputContainer $isDark={isDark}>
                  <Ionicons
                    name="hardware-chip-outline"
                    size={22}
                    color={isDark ? '#94a3b8' : '#718096'}
                  />
                  <Input
                    $isDark={isDark}
                    value={formData.collar_id || ''}
                    onChangeText={(v) =>
                      handleChange('collar_id', String(v || '').toUpperCase())
                    }
                    placeholder={t('agregarMascota.collarPlaceholder')}
                    autoCapitalize="characters"
                  />
                </InputContainer>

                <Text style={styles.collarHint}>
                  {t('agregarMascota.collarHint')}
                </Text>
              </CollarSection>
            </FormSection>
          )}

          <SubmitButton onPress={handleRegistro} disabled={loading}>
            <SubmitButtonGradient colors={['#5dc1b9', '#42a8a1']}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="add-circle-outline" size={20} color="#fff" />
                  <SubmitButtonText>{t('agregarMascota.submit')}</SubmitButtonText>
                </>
              )}
            </SubmitButtonGradient>
          </SubmitButton>
        </ScreenContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default AgregarMascotaScreen;
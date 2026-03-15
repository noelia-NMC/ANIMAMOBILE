import React, { useState, useRef } from 'react';
import {
  View,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { registrarPerfilMascota } from '../../services/perfilMascotaService';
import { useTranslation } from 'react-i18next';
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
  CollarSection,
  CollarTitle,
  CollarInfo,
  SubmitButton,
  SubmitButtonGradient,
  SubmitButtonText,
  DatePressable
} from '../../styles/RegistroMascotaStyles';

const RegistroMascotaScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings?.theme === 'dark';

  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('canino');
  const [raza, setRaza] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [genero, setGenero] = useState('');
  const [collarId, setCollarId] = useState('');
  const [loading, setLoading] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [fechaDate, setFechaDate] = useState(null);

  const yaNavego = useRef(false);

  const formatDateYYYYMMDD = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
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
    setFechaNacimiento(formatDateYYYYMMDD(selectedDate));

    if (Platform.OS === 'ios') {
      setShowDatePicker(false);
    }
  };

  const handleRegistro = async () => {
    if (!nombre.trim() || !especie || !fechaNacimiento.trim() || !genero) {
      Alert.alert(
        t('registroMascota.alerts.incompleteFieldsTitle'),
        t('registroMascota.alerts.incompleteFieldsMessage')
      );
      return;
    }

    setLoading(true);
    try {
      const datosMascota = {
        nombre: nombre.trim(),
        especie,
        raza: raza.trim(),
        fecha_nacimiento: fechaNacimiento.trim(),
        genero,
        collar_id: especie === 'canino' ? collarId.trim() : null
      };

      await registrarPerfilMascota(datosMascota);

      Keyboard.dismiss();

      Alert.alert(
        t('registroMascota.alerts.registerSuccessTitle'),
        t('registroMascota.alerts.registerSuccessMessage', { nombre: nombre.trim() }),
        [
          {
            text: t('registroMascota.alerts.continue'),
            onPress: () => {
              if (!yaNavego.current) {
                yaNavego.current = true;
                navigation.replace('MainDrawer');
              }
            }
          }
        ]
      );

      if (!yaNavego.current) {
        yaNavego.current = true;
        navigation.replace('MainDrawer');
      }
    } catch (error) {
      Alert.alert(
        t('registroMascota.alerts.registerErrorTitle'),
        error?.message || t('registroMascota.alerts.registerErrorMessage')
      );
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
        <ScreenContainer $isDark={isDark}>
          <HeaderContainer>
            <Subtitle $isDark={isDark}>
              {t('registroMascota.subtitle')}
            </Subtitle>
          </HeaderContainer>

          <FormSection>
            <Label $isDark={isDark}>{t('registroMascota.speciesQuestion')}</Label>
            <SpeciesSelector>
              <SpeciesButton
                isActive={especie === 'canino'}
                $isDark={isDark}
                onPress={() => setEspecie('canino')}
              >
                <Ionicons
                  name="paw"
                  size={22}
                  color={especie === 'canino' ? '#2d6e68' : isDark ? '#94a3b8' : '#4b5563'}
                />
                <SpeciesText isActive={especie === 'canino'} $isDark={isDark}>
                  {t('registroMascota.species.dog')}
                </SpeciesText>
              </SpeciesButton>

              <SpeciesButton
                isActive={especie === 'felino'}
                $isDark={isDark}
                onPress={() => setEspecie('felino')}
              >
                <Ionicons
                  name="logo-octocat"
                  size={22}
                  color={especie === 'felino' ? '#2d6e68' : isDark ? '#94a3b8' : '#4b5563'}
                />
                <SpeciesText isActive={especie === 'felino'} $isDark={isDark}>
                  {t('registroMascota.species.cat')}
                </SpeciesText>
              </SpeciesButton>
            </SpeciesSelector>
          </FormSection>

          <FormSection>
            <Label $isDark={isDark}>{t('registroMascota.name')}</Label>
            <InputContainer $isDark={isDark}>
              <Ionicons name="paw-outline" size={20} color={isDark ? '#94a3b8' : '#9ca3af'} style={{ marginRight: 10 }} />
              <Input
                $isDark={isDark}
                placeholder={t('registroMascota.namePlaceholder')}
                value={nombre}
                onChangeText={setNombre}
                returnKeyType="next"
              />
            </InputContainer>
          </FormSection>

          <FormSection>
            <Label $isDark={isDark}>{t('registroMascota.breed')}</Label>
            <InputContainer $isDark={isDark}>
              <Ionicons name="leaf-outline" size={20} color={isDark ? '#94a3b8' : '#9ca3af'} style={{ marginRight: 10 }} />
              <Input
                $isDark={isDark}
                placeholder={t('registroMascota.breedPlaceholder')}
                value={raza}
                onChangeText={setRaza}
                returnKeyType="next"
              />
            </InputContainer>
          </FormSection>

          <FormSection>
            <Label $isDark={isDark}>{t('registroMascota.birthDate')}</Label>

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
                  placeholder={t('registroMascota.birthDatePlaceholder')}
                  value={fechaNacimiento}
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
            <Label $isDark={isDark}>{t('registroMascota.gender')}</Label>
            <PickerContainer $isDark={isDark}>
              <Picker
                selectedValue={genero}
                onValueChange={setGenero}
                style={{
                  height: 52,
                  width: '100%',
                  color: isDark ? '#f1f5f9' : '#1f2937',
                  backgroundColor: isDark ? '#1e293b' : '#ffffff',
                }}
                dropdownIconColor={isDark ? '#f1f5f9' : '#1f2937'}
              >
                <Picker.Item label={t('registroMascota.genderPlaceholder')} value="" />
                <Picker.Item label={t('registroMascota.genderMale')} value="Macho" />
                <Picker.Item label={t('registroMascota.genderFemale')} value="Hembra" />
              </Picker>
            </PickerContainer>
          </FormSection>

          {especie === 'canino' && (
            <FormSection>
              <CollarSection $isDark={isDark}>
                <CollarTitle $isDark={isDark}>
                  {t('registroMascota.collarTitle')}
                </CollarTitle>

                <InputContainer $isDark={isDark}>
                  <Ionicons
                    name="hardware-chip-outline"
                    size={20}
                    color={isDark ? '#94a3b8' : '#9ca3af'}
                    style={{ marginRight: 10 }}
                  />
                  <Input
                    $isDark={isDark}
                    placeholder={t('registroMascota.collarPlaceholder')}
                    value={collarId}
                    onChangeText={setCollarId}
                    returnKeyType="done"
                  />
                </InputContainer>

                <CollarInfo $isDark={isDark}>
                  {t('registroMascota.collarInfo')}
                </CollarInfo>
              </CollarSection>
            </FormSection>
          )}

          <SubmitButton onPress={handleRegistro} disabled={loading}>
            <SubmitButtonGradient colors={['#5dc1b9', '#42a8a1']}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <SubmitButtonText>{t('registroMascota.submit')}</SubmitButtonText>
                </>
              )}
            </SubmitButtonGradient>
          </SubmitButton>
        </ScreenContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default RegistroMascotaScreen;
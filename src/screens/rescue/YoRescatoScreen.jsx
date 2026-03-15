import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StatusBar,
  Platform,
  Keyboard,
  Alert,
  BackHandler,
  ScrollView,
  View,
  Text,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from 'react-native';
import { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { ref, push } from 'firebase/database';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';

import { db } from '../../config/firebaseConfig';
import { getMiPerfilUsuario } from '../../services/userService';
import {
  Container,
  Header,
  HeaderContent,
  BackButton,
  HeaderTitleContainer,
  HeaderTitle,
  HeaderSubtitle,
  ContentContainer,
  MapContainer,
  StyledMap,
  FormContainer,
  InputContainer,
  InputLabel,
  Input,
  CharacterCount,
  ButtonContainer,
  Button,
  ButtonText,
  LoadingContainer,
  LoadingText,
  getYoRescatoColors,
} from '../../styles/YoRescatoStyles';

const fallbackRegion = {
  latitude: -17.3935,
  longitude: -66.1570,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const DEFAULT_COUNTRY_CODE = '591';

const YoRescatoScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';
  const colors = getYoRescatoColors(isDark);

  const [region, setRegion] = useState(null);
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  const mapRef = useRef(null);
  const descriptionInputRef = useRef(null);

  useEffect(() => {
    StatusBar.setBarStyle('light-content', true);
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(isDark ? '#111827' : '#42a8a1', true);
    }

    return () => {
      StatusBar.setBarStyle(isDark ? 'light-content' : 'default', true);
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor(isDark ? '#0f172a' : '#ffffff', true);
      }
    };
  }, [isDark]);

  useEffect(() => {
    const backAction = () => {
      if (
        description.trim().length > 0 ||
        contactPhone.trim().length > 0 ||
        contactEmail.trim().length > 0
      ) {
        Alert.alert(
          t('rescues.report.discard_title'),
          t('rescues.report.discard_message'),
          [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('common.exit'), onPress: () => navigation.goBack() },
          ]
        );
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [description, contactPhone, contactEmail, navigation, t]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  useEffect(() => {
    const obtenerPerfil = async () => {
      try {
        const perfil = await getMiPerfilUsuario();
        setUserProfile(perfil || null);
      } catch {
        setUserProfile(null);
      }
    };

    obtenerPerfil();
  }, []);

  useEffect(() => {
    const obtenerUbicacion = async () => {
      try {
        setIsLocationLoading(true);
        setLocationError(null);

        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          setLocationError(t('rescues.report.location_denied_short'));
          setRegion(fallbackRegion);
          setIsLocationLoading(false);

          Alert.alert(
            t('rescues.report.location_unavailable_title'),
            t('rescues.report.location_unavailable_message')
          );
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
          timeout: 20000,
          maximumAge: 10000,
        });

        setRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } catch (error) {
        setLocationError(error?.message || t('rescues.report.location_error_short'));
        setRegion(fallbackRegion);

        Alert.alert(
          t('rescues.report.approx_location_title'),
          t('rescues.report.approx_location_message')
        );
      } finally {
        setIsLocationLoading(false);
      }
    };

    obtenerUbicacion();
  }, [t]);

  const limpiarTelefonoInput = (valor = '') => {
    return valor.replace(/\D/g, '').slice(0, 15);
  };

  const normalizarTelefonoWhatsApp = (valor = '') => {
    const digits = limpiarTelefonoInput(valor);

    if (!digits) return '';

    if (digits.startsWith(DEFAULT_COUNTRY_CODE) && digits.length >= 11 && digits.length <= 15) {
      return digits;
    }

    if (digits.length === 8) {
      return `${DEFAULT_COUNTRY_CODE}${digits}`;
    }

    if (digits.length >= 11 && digits.length <= 15) {
      return digits;
    }

    return digits;
  };

  const telefonoPreview = contactPhone ? normalizarTelefonoWhatsApp(contactPhone) : '';

  const esEmailValido = (email) => {
    if (!email.trim()) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  };

  const validarDatos = useCallback(() => {
    if (!description.trim()) {
      Alert.alert(
        t('rescues.report.validation_missing_desc_title'),
        t('rescues.report.validation_missing_desc_message')
      );
      descriptionInputRef.current?.focus();
      return false;
    }

    if (description.trim().length < 10) {
      Alert.alert(
        t('rescues.report.validation_short_desc_title'),
        t('rescues.report.validation_short_desc_message')
      );
      descriptionInputRef.current?.focus();
      return false;
    }

    if (!region?.latitude || !region?.longitude) {
      Alert.alert(
        t('rescues.report.validation_location_not_ready_title'),
        t('rescues.report.validation_location_not_ready_message')
      );
      return false;
    }

    const phone = normalizarTelefonoWhatsApp(contactPhone);

    if (contactPhone.trim()) {
      if (!/^\d+$/.test(limpiarTelefonoInput(contactPhone))) {
        Alert.alert(
          t('rescues.report.validation_whatsapp_title'),
          t('rescues.report.validation_whatsapp_numbers')
        );
        return false;
      }

      const digits = limpiarTelefonoInput(contactPhone);
      const esBoliviaLocal = digits.length === 8;
      const esInternacional = phone.length >= 11 && phone.length <= 15;

      if (!esBoliviaLocal && !esInternacional) {
        Alert.alert(
          t('rescues.report.validation_whatsapp_title'),
          t('rescues.report.validation_whatsapp_message')
        );
        return false;
      }
    }

    if (!esEmailValido(contactEmail)) {
      Alert.alert(
        t('rescues.report.validation_email_title'),
        t('rescues.report.validation_email_message')
      );
      return false;
    }

    return true;
  }, [description, region, contactPhone, contactEmail, t]);

  const enfocarUbicacionActual = async () => {
    try {
      Keyboard.dismiss();

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 10000,
      });

      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);
    } catch {
      Alert.alert(
        t('rescues.report.refresh_location_error_title'),
        t('rescues.report.refresh_location_error_message')
      );
    }
  };

  const handleRegionChange = useCallback((newRegion) => {
    if (newRegion && !Number.isNaN(newRegion.latitude) && !Number.isNaN(newRegion.longitude)) {
      setRegion(newRegion);
    }
  }, []);

  const handleLimpiar = useCallback(() => {
    Alert.alert(t('rescues.report.clear_title'), t('rescues.report.clear_message'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.clear'),
        onPress: () => {
          setDescription('');
          setContactPhone('');
          setContactEmail('');
        },
      },
    ]);
  }, [t]);

  const handlePublicar = async () => {
    Keyboard.dismiss();

    if (!validarDatos()) return;

    const phone = normalizarTelefonoWhatsApp(contactPhone);
    const email = contactEmail.trim();

    try {
      setIsPublishing(true);

      const nombreUsuario =
        userProfile?.nombre ||
        userProfile?.nombres ||
        userProfile?.email ||
        t('rescues.report.guest_user');

      const rescateData = {
        descripcion: description.trim(),
        ubicacion: {
          lat: region.latitude,
          lng: region.longitude,
        },
        fecha: Date.now(),
        fechaCreacion: new Date().toISOString(),
        estado: 'pendiente',
        activo: true,
        creadorId: userProfile?.id || null,
        creador: nombreUsuario,
        creadorEmail: userProfile?.email || null,
        esInvitado: !userProfile?.id,
        contacto: {
          whatsapp: phone || null,
          email: email || null,
          tieneContacto: Boolean(phone || email),
        },
        ayudante: null,
        ayudanteId: null,
        fechaAsignacion: null,
        fechaFinalizacion: null,
        precisionUbicacion: locationError ? 'aproximada' : 'exacta',
        plataforma: Platform.OS,
      };

      await push(ref(db, 'rescates'), rescateData);

      setDescription('');
      setContactPhone('');
      setContactEmail('');

      Alert.alert(
        t('rescues.report.success_title'),
        t('rescues.report.success_message'),
        [
          { text: t('rescues.report.view_rescues'), onPress: () => navigation.navigate('RescatesMain') },
          { text: t('rescues.report.publish_another'), style: 'cancel' },
        ]
      );
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('rescues.report.publish_error_message')
      );
      console.error('Error publicando rescate:', error);
    } finally {
      setIsPublishing(false);
    }
  };

  const hasContent = description.length > 0 || contactPhone.length > 0 || contactEmail.length > 0;

  if (isLocationLoading) {
    return (
      <Container dark={isDark}>
        <Header dark={isDark}>
          <HeaderContent>
            <BackButton onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </BackButton>

            <HeaderTitleContainer>
              <HeaderTitle>{t('rescues.report.title')}</HeaderTitle>
              <HeaderSubtitle>{t('rescues.report.loading_location_subtitle')}</HeaderSubtitle>
            </HeaderTitleContainer>
          </HeaderContent>
        </Header>

        <LoadingContainer dark={isDark}>
          <Ionicons name="location-outline" size={48} color={colors.primary} />
          <LoadingText dark={isDark}>{t('rescues.report.loading_location')}</LoadingText>
          <LoadingText dark={isDark} style={{ fontSize: 14, marginTop: 8, opacity: 0.7 }}>
            {t('rescues.report.loading_location_hint')}
          </LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  if (!region) {
    return (
      <Container dark={isDark}>
        <Header dark={isDark}>
          <HeaderContent>
            <BackButton onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </BackButton>

            <HeaderTitleContainer>
              <HeaderTitle>{t('rescues.report.title')}</HeaderTitle>
              <HeaderSubtitle>{t('rescues.report.map_error_subtitle')}</HeaderSubtitle>
            </HeaderTitleContainer>
          </HeaderContent>
        </Header>

        <LoadingContainer dark={isDark}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <LoadingText dark={isDark}>{t('rescues.report.map_error_title')}</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container dark={isDark}>
      <Header dark={isDark}>
        <HeaderContent>
          <BackButton
            onPress={() => {
              if (description.trim() || contactPhone.trim() || contactEmail.trim()) {
                Alert.alert(
                  t('rescues.report.discard_title'),
                  t('rescues.report.discard_message'),
                  [
                    { text: t('common.cancel'), style: 'cancel' },
                    { text: t('common.exit'), onPress: () => navigation.goBack() },
                  ]
                );
              } else {
                navigation.goBack();
              }
            }}
          >
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </BackButton>

          <HeaderTitleContainer>
            <HeaderTitle>{t('rescues.report.title')}</HeaderTitle>
            <HeaderSubtitle>
              {locationError
                ? t('rescues.report.approx_location_short')
                : t('rescues.report.header_subtitle')}
            </HeaderSubtitle>
          </HeaderTitleContainer>

          <BackButton onPress={enfocarUbicacionActual}>
            <Ionicons name="locate" size={20} color="#ffffff" />
          </BackButton>
        </HeaderContent>
      </Header>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ContentContainer>
            {!isKeyboardVisible && (
              <MapContainer dark={isDark}>
                <StyledMap
                  ref={mapRef}
                  region={region}
                  onRegionChangeComplete={handleRegionChange}
                  showsUserLocation={!locationError}
                  showsMyLocationButton={!locationError}
                  mapType="standard"
                  pitchEnabled={false}
                  rotateEnabled={false}
                  scrollEnabled
                  zoomEnabled
                >
                  <Marker
                    coordinate={region}
                    title={t('rescues.report.map_marker_title')}
                    description={t('rescues.report.map_marker_desc')}
                    pinColor={colors.error}
                  />
                </StyledMap>

                {locationError ? (
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      left: 10,
                      right: 10,
                      backgroundColor: isDark ? 'rgba(17,24,39,0.95)' : 'rgba(255,255,255,0.95)',
                      borderRadius: 10,
                      padding: 10,
                      borderWidth: 1,
                      borderColor: isDark ? colors.border : '#fde68a',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        textAlign: 'center',
                        color: isDark ? '#fcd34d' : '#b45309',
                        fontWeight: '600',
                      }}
                    >
                      {t('rescues.report.map_approx_hint')}
                    </Text>
                  </View>
                ) : null}
              </MapContainer>
            )}

            <FormContainer dark={isDark}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                overScrollMode="never"
                bounces={false}
                contentContainerStyle={{ paddingBottom: 40 }}
              >
                <InputContainer>
                  <InputLabel dark={isDark}>
                    <Ionicons name="create-outline" size={18} color={colors.primary} />{' '}
                    {t('rescues.report.description_label')}
                  </InputLabel>

                  <Input
                    ref={descriptionInputRef}
                    placeholder={t('rescues.report.description_placeholder')}
                    placeholderTextColor={isDark ? '#94a3b8' : '#9ca3af'}
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    maxLength={300}
                    textAlignVertical="top"
                    returnKeyType="default"
                    blurOnSubmit={false}
                    autoCorrect
                    spellCheck
                    editable={!isPublishing}
                    dark={isDark}
                  />

                  <CharacterCount isNearLimit={description.length > 250} dark={isDark}>
                    {description.length}/300 {t('rescues.report.characters')}
                  </CharacterCount>
                </InputContainer>

                <InputContainer>
                  <InputLabel dark={isDark}>
                    <Ionicons name="logo-whatsapp" size={18} color={colors.primary} />{' '}
                    {t('rescues.report.whatsapp_label')}
                  </InputLabel>

                  <Input
                    placeholder={t('rescues.report.whatsapp_placeholder')}
                    placeholderTextColor={isDark ? '#94a3b8' : '#9ca3af'}
                    value={contactPhone}
                    onChangeText={(text) => setContactPhone(limpiarTelefonoInput(text))}
                    keyboardType={Platform.OS === 'ios' ? 'number-pad' : 'phone-pad'}
                    editable={!isPublishing}
                    maxLength={15}
                    dark={isDark}
                  />

                  <View
                    style={{
                      marginTop: 8,
                      backgroundColor: isDark ? '#052e16' : '#f0fdf4',
                      borderRadius: 10,
                      padding: 10,
                      borderWidth: 1,
                      borderColor: isDark ? '#166534' : '#bbf7d0',
                    }}
                  >
                    <Text
                      style={{
                        color: isDark ? '#86efac' : '#166534',
                        fontSize: 12,
                        lineHeight: 18,
                        fontWeight: '600',
                      }}
                    >
                      {t('rescues.report.whatsapp_help')}
                    </Text>

                    {contactPhone.trim() ? (
                      <Text
                        style={{
                          marginTop: 6,
                          color: isDark ? '#86efac' : '#15803d',
                          fontSize: 12,
                          lineHeight: 18,
                        }}
                      >
                        {t('rescues.report.whatsapp_saved_as')}{' '}
                        {telefonoPreview || t('rescues.report.invalid_number')}
                      </Text>
                    ) : null}
                  </View>
                </InputContainer>

                <InputContainer>
                  <InputLabel dark={isDark}>
                    <Ionicons name="mail-outline" size={18} color={colors.primary} />{' '}
                    {t('rescues.report.email_label')}
                  </InputLabel>

                  <Input
                    placeholder={t('rescues.report.email_placeholder')}
                    placeholderTextColor={isDark ? '#94a3b8' : '#9ca3af'}
                    value={contactEmail}
                    onChangeText={setContactEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isPublishing}
                    maxLength={120}
                    dark={isDark}
                  />
                </InputContainer>

                <View
                  style={{
                    backgroundColor: isDark ? '#082f49' : '#f0f9ff',
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: 14,
                    borderWidth: 1,
                    borderColor: isDark ? '#1d4ed8' : '#bfdbfe',
                  }}
                >
                  <Text
                    style={{
                      color: isDark ? '#93c5fd' : '#1e3a8a',
                      fontSize: 13,
                      lineHeight: 18,
                    }}
                  >
                    {t('rescues.report.optional_contact_info')}
                  </Text>
                </View>

                <ButtonContainer>
                  <Button
                    onPress={handlePublicar}
                    disabled={isPublishing || !description.trim() || description.trim().length < 10}
                    dark={isDark}
                  >
                    <Ionicons
                      name={isPublishing ? 'hourglass-outline' : 'heart-outline'}
                      size={20}
                      color="#ffffff"
                    />
                    <ButtonText>
                      {isPublishing
                        ? t('rescues.report.publishing')
                        : t('rescues.report.publish_button')}
                    </ButtonText>
                  </Button>

                  {hasContent && !isPublishing && (
                    <TouchableOpacity
                      onPress={handleLimpiar}
                      activeOpacity={0.7}
                      style={{
                        marginTop: 12,
                        paddingVertical: 14,
                        paddingHorizontal: 16,
                        borderRadius: 16,
                        borderWidth: 1.5,
                        borderColor: colors.primary,
                        backgroundColor: 'transparent',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 52,
                      }}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.primary} />
                      <Text
                        style={{
                          color: colors.primary,
                          fontWeight: '700',
                          fontSize: 15,
                          marginLeft: 8,
                          lineHeight: 20,
                        }}
                      >
                        {t('rescues.report.clear_form')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </ButtonContainer>
              </ScrollView>
            </FormContainer>
          </ContentContainer>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Container>
  );
};

export default YoRescatoScreen;
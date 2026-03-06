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
  colors,
} from '../../styles/YoRescatoStyles';
import { Ionicons } from '@expo/vector-icons';

const fallbackRegion = {
  latitude: -17.3935,
  longitude: -66.1570,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const YoRescatoScreen = ({ navigation }) => {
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
      StatusBar.setBackgroundColor('#42a8a1', true);
    }
    return () => {
      StatusBar.setBarStyle('default', true);
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor('#ffffff', true);
      }
    };
  }, []);

  useEffect(() => {
    const backAction = () => {
      if (
        description.trim().length > 0 ||
        contactPhone.trim().length > 0 ||
        contactEmail.trim().length > 0
      ) {
        Alert.alert(
          'Descartar reporte',
          '¿Seguro que quieres salir? Se perderá la información escrita.',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Salir', onPress: () => navigation.goBack() },
          ]
        );
        return true;
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [description, contactPhone, contactEmail, navigation]);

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
          setLocationError('Permisos de ubicación denegados');
          setRegion(fallbackRegion);
          setIsLocationLoading(false);
          Alert.alert(
            'Ubicación no disponible',
            'No se dio permiso de ubicación. Se mostrará un mapa general para que ubiques el rescate manualmente.'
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
        setLocationError(error?.message || 'No se pudo obtener la ubicación');
        setRegion(fallbackRegion);
        Alert.alert(
          'Ubicación aproximada',
          'No se pudo obtener tu ubicación exacta. Igual puedes mover el mapa al lugar correcto.'
        );
      } finally {
        setIsLocationLoading(false);
      }
    };
    obtenerUbicacion();
  }, []);

  const normalizarTelefono = (valor) => valor.replace(/[^\d+]/g, '').trim();

  const esEmailValido = (email) => {
    if (!email.trim()) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  };

  const validarDatos = useCallback(() => {
    if (!description.trim()) {
      Alert.alert('Falta descripción', 'Escribe qué está pasando con el animalito.');
      descriptionInputRef.current?.focus();
      return false;
    }
    if (description.trim().length < 10) {
      Alert.alert(
        'Descripción muy corta',
        'Pon un poquito más de detalle para que puedan ayudar mejor.'
      );
      descriptionInputRef.current?.focus();
      return false;
    }
    if (!region?.latitude || !region?.longitude) {
      Alert.alert('Ubicación no lista', 'Espera un momento o mueve el mapa manualmente.');
      return false;
    }
    const phone = normalizarTelefono(contactPhone);
    if (phone && phone.length < 7) {
      Alert.alert('WhatsApp no válido', 'Revisa el número de WhatsApp.');
      return false;
    }
    if (!esEmailValido(contactEmail)) {
      Alert.alert('Correo no válido', 'Revisa el correo que escribiste.');
      return false;
    }
    return true;
  }, [description, region, contactPhone, contactEmail]);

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
      Alert.alert('No se pudo actualizar', 'No se pudo obtener tu ubicación actual.');
    }
  };

  const handleRegionChange = useCallback((newRegion) => {
    if (
      newRegion &&
      !Number.isNaN(newRegion.latitude) &&
      !Number.isNaN(newRegion.longitude)
    ) {
      setRegion(newRegion);
    }
  }, []);

  const handleLimpiar = useCallback(() => {
    Alert.alert(
      'Limpiar formulario',
      '¿Seguro que quieres borrar lo escrito?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          onPress: () => {
            setDescription('');
            setContactPhone('');
            setContactEmail('');
          },
        },
      ]
    );
  }, []);

  const handlePublicar = async () => {
    Keyboard.dismiss();
    if (!validarDatos()) return;

    const phone = normalizarTelefono(contactPhone);
    const email = contactEmail.trim();

    try {
      setIsPublishing(true);

      const nombreUsuario =
        userProfile?.nombre ||
        userProfile?.nombres ||
        userProfile?.email ||
        'Usuario invitado';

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
        'Rescate publicado',
        'Tu rescate ya fue publicado.\n\nPor favor espera unos minutos a que alguien acepte el rescate o se comunique contigo. Así el animalito no se queda solo.',
        [
          { text: 'Ver rescates', onPress: () => navigation.navigate('RescatesMain') },
          { text: 'Publicar otro', style: 'cancel' },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Error al publicar',
        'No se pudo publicar el rescate. Revisa tu internet e intenta otra vez.'
      );
      console.error('Error publicando rescate:', error);
    } finally {
      setIsPublishing(false);
    }
  };

  const hasContent =
    description.length > 0 || contactPhone.length > 0 || contactEmail.length > 0;

  if (isLocationLoading) {
    return (
      <Container>
        <Header>
          <HeaderContent>
            <BackButton onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </BackButton>
            <HeaderTitleContainer>
              <HeaderTitle>Reportar rescate</HeaderTitle>
              <HeaderSubtitle>Obteniendo ubicación...</HeaderSubtitle>
            </HeaderTitleContainer>
          </HeaderContent>
        </Header>
        <LoadingContainer>
          <Ionicons name="location-outline" size={48} color="#42a8a1" />
          <LoadingText>Obteniendo tu ubicación...</LoadingText>
          <LoadingText style={{ fontSize: 14, marginTop: 8, opacity: 0.7 }}>
            Esto puede tardar unos segundos
          </LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  if (!region) {
    return (
      <Container>
        <Header>
          <HeaderContent>
            <BackButton onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </BackButton>
            <HeaderTitleContainer>
              <HeaderTitle>Reportar rescate</HeaderTitle>
              <HeaderSubtitle>No se pudo cargar el mapa</HeaderSubtitle>
            </HeaderTitleContainer>
          </HeaderContent>
        </Header>
        <LoadingContainer>
          <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
          <LoadingText>No se pudo cargar el mapa</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderContent>
          <BackButton
            onPress={() => {
              if (description.trim() || contactPhone.trim() || contactEmail.trim()) {
                Alert.alert(
                  'Descartar reporte',
                  '¿Seguro que quieres salir? Se perderá la información escrita.',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Salir', onPress: () => navigation.goBack() },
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
            <HeaderTitle>Reportar rescate</HeaderTitle>
            <HeaderSubtitle>
              {locationError
                ? 'Ubicación aproximada, mueve el mapa'
                : 'Ubica y describe la situación'}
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
              <MapContainer>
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
                    title="Ubicación del rescate"
                    description="Mueve el mapa para ajustar el lugar exacto"
                    pinColor="#ef4444"
                  />
                </StyledMap>

                {locationError ? (
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      left: 10,
                      right: 10,
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      borderRadius: 10,
                      padding: 10,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        textAlign: 'center',
                        color: '#b45309',
                        fontWeight: '600',
                      }}
                    >
                      Ubicación aproximada. Mueve el mapa al punto correcto.
                    </Text>
                  </View>
                ) : null}
              </MapContainer>
            )}

            <FormContainer>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                overScrollMode="never"
                bounces={false}
                contentContainerStyle={{ paddingBottom: 40 }}
              >
                <InputContainer>
                  <InputLabel>
                    <Ionicons name="create-outline" size={18} color="#42a8a1" />{' '}
                    Describe la situación *
                  </InputLabel>
                  <Input
                    ref={descriptionInputRef}
                    placeholder="Ej: Perrito herido, está solo y parece asustado..."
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
                  />
                  <CharacterCount isNearLimit={description.length > 250}>
                    {description.length}/300 caracteres
                  </CharacterCount>
                </InputContainer>

                <InputContainer>
                  <InputLabel>
                    <Ionicons name="logo-whatsapp" size={18} color="#42a8a1" /> WhatsApp
                    (opcional)
                  </InputLabel>
                  <Input
                    placeholder="Ej: 72233445"
                    value={contactPhone}
                    onChangeText={setContactPhone}
                    keyboardType="phone-pad"
                    editable={!isPublishing}
                    maxLength={20}
                  />
                </InputContainer>

                <InputContainer>
                  <InputLabel>
                    <Ionicons name="mail-outline" size={18} color="#42a8a1" /> Correo
                    (opcional)
                  </InputLabel>
                  <Input
                    placeholder="Ej: correo@ejemplo.com"
                    value={contactEmail}
                    onChangeText={setContactEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isPublishing}
                    maxLength={120}
                  />
                </InputContainer>

                <View
                  style={{
                    backgroundColor: '#f0f9ff',
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: 14,
                  }}
                >
                  <Text style={{ color: '#1e3a8a', fontSize: 13, lineHeight: 18 }}>
                    El WhatsApp y el correo son opcionales. Si no quieres compartirlos,
                    igual puedes publicar el rescate con solo la descripción.
                  </Text>
                </View>

                <ButtonContainer>
                  <Button
                    onPress={handlePublicar}
                    disabled={
                      isPublishing || !description.trim() || description.trim().length < 10
                    }
                  >
                    <Ionicons
                      name={isPublishing ? 'hourglass-outline' : 'heart-outline'}
                      size={20}
                      color="#ffffff"
                    />
                    <ButtonText>
                      {isPublishing ? 'Publicando...' : 'Publicar rescate'}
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
                        Limpiar formulario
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
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Animated,
  View,
  Alert,
  ActivityIndicator,
  Text,
  Modal,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMisPerfiles, getContextoClinicaPerfil } from '../../services/perfilMascotaService';
import { useFocusEffect } from '@react-navigation/native';
import { getUnreadCount } from '../../services/notificationInboxService';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';

import {
  Container,
  GradientHeader,
  HeaderContent,
  HeaderRow,
  HeaderTitle,
  HeaderSubtitle,
  MenuButton,
  Content,
  WelcomeSection,
  WelcomeMessage,
  WelcomeName,
  PetAvatarContainer,
  PetAvatar,
  CardsGrid,
  Card,
  CardGradient,
  CardIcon,
  CardContent,
  CardTitle,
  CardDescription,
  BottomNavigation,
  NavButton,
  NavButtonText,
  FooterContainer,
  QuickActionButton,
  ButtonNotch,
  NotificationBadge,
  NotificationText,
  CenteredContainer,
  ChangePetIcon,
  ModalOverlay,
  ModalContentContainer,
  ModalHeader,
  ModalTitle,
  CloseModalButton,
  PetSelectItem,
  PetSelectAvatar,
  PetSelectName,
  AddPetButton,
  AddPetButtonText,
  ChatbotButton,
  HeaderSubCont,
} from '../../styles/HomeStyles';

const HomeScreen = ({ navigation }) => {
  const { isGuest, user } = useAuth();
  const { t } = useTranslation();
  const { isDarkMode, themeColors } = useSettings();

  const animateScale = useRef(new Animated.Value(0.96)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideUpAnim = useRef(new Animated.Value(30)).current;

  const [perfilesMascotas, setPerfilesMascotas] = useState([]);
  const [perfilActivo, setPerfilActivo] = useState(null);
  const [contextoClinica, setContextoClinica] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [clinicModalVisible, setClinicModalVisible] = useState(false);
  const [loading, setLoading] = useState(!isGuest);
  const [error, setError] = useState(null);
  const [notifications, setNotifications] = useState(0);

  const startAnimations = () => {
    Animated.parallel([
      Animated.spring(animateScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideUpAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const cargarBadgeNotificaciones = async () => {
    try {
      const count = await getUnreadCount();
      setNotifications(count);
    } catch {
      setNotifications(0);
    }
  };

  const cargarContextoClinica = async (perfilId) => {
    try {
      if (!perfilId) {
        setContextoClinica(null);
        return;
      }

      const data = await getContextoClinicaPerfil(perfilId);
      setContextoClinica(data);
    } catch (err) {
      console.error('Error cargando contexto clínica:', err);
      setContextoClinica(null);
    }
  };

  const cargarPerfiles = async () => {
    try {
      setLoading(true);
      setError(null);

      const misPerfiles = await getMisPerfiles();

      if (misPerfiles && misPerfiles.length > 0) {
        setPerfilesMascotas(misPerfiles);

        const ultimoIdActivo = await AsyncStorage.getItem('perfilActivoId');
        const perfilGuardado = misPerfiles.find(
          (p) => p.id.toString() === ultimoIdActivo
        );

        const perfilAEstablecer = perfilGuardado || misPerfiles[0];
        setPerfilActivo(perfilAEstablecer);

        await AsyncStorage.setItem(
          'perfilActivoId',
          perfilAEstablecer.id.toString()
        );

        await cargarContextoClinica(perfilAEstablecer.id);
        startAnimations();
      } else {
        Alert.alert(t('home.no_pets_title'), t('home.no_pets_message'), [
          { text: 'OK', onPress: () => navigation.replace('RegistroMascota') },
        ]);
      }
    } catch (err) {
      console.error('Error al cargar perfiles de mascota:', err);
      setError(t('home.profiles_error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isGuest) {
      setLoading(false);
      setError(null);
      startAnimations();
      return;
    }

    const unsubscribe = navigation.addListener('focus', () => {
      cargarPerfiles();
      cargarBadgeNotificaciones();
    });

    return unsubscribe;
  }, [navigation, isGuest, t]);

  useFocusEffect(
    useCallback(() => {
      if (!isGuest) {
        cargarBadgeNotificaciones();
      }
    }, [isGuest])
  );

  const cambiarPerfilActivo = async (mascota) => {
    setPerfilActivo(mascota);
    await AsyncStorage.setItem('perfilActivoId', mascota.id.toString());
    await cargarContextoClinica(mascota.id);
    setModalVisible(false);
  };

  const abrirModalClinica = () => {
    setClinicModalVisible(true);
  };

  if (!isGuest && loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
        <CenteredContainer dark={isDarkMode}>
          <ActivityIndicator size="large" color="#42a8a1" />
          <Text style={{ marginTop: 10, color: themeColors.textSecondary }}>
            {t('home.loading_profiles')}
          </Text>
        </CenteredContainer>
      </SafeAreaView>
    );
  }

  if (!isGuest && error) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
        <CenteredContainer dark={isDarkMode}>
          <Text style={{ color: themeColors.danger, textAlign: 'center' }}>{error}</Text>
        </CenteredContainer>
      </SafeAreaView>
    );
  }

  if (!isGuest && !perfilActivo) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
        <CenteredContainer dark={isDarkMode}>
          <Text style={{ color: themeColors.textSecondary, textAlign: 'center' }}>
            {t('home.no_pet_profile')}
          </Text>
        </CenteredContainer>
      </SafeAreaView>
    );
  }

  if (isGuest) {
    const guestCardsData = [
      {
        icon: 'bullhorn',
        title: t('home.guest_card_report_title'),
        description: t('home.guest_card_report_description'),
        color: ['#42a8a1', '#5dc1b9'],
        screen: 'Yo Rescato',
      },
      {
        icon: 'search-location',
        title: t('home.guest_card_rescues_title'),
        description: t('home.guest_card_rescues_description'),
        color: ['#5dc1b9', '#8ae0db'],
        screen: 'Ver Rescates',
      },
    ];

    return (
      <Container dark={isDarkMode}>
        <StatusBar style="light" backgroundColor="#42a8a1" />

        <GradientHeader colors={['#42a8a1', '#5dc1b9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          <SafeAreaView>
            <HeaderContent>
              <HeaderRow>
                <MenuButton onPress={() => navigation.openDrawer()}>
                  <Ionicons name="menu" size={28} color="#fff" />
                </MenuButton>

                <HeaderTitle>ANIMA</HeaderTitle>

                <View style={{ width: 26 }} />
              </HeaderRow>

              <HeaderSubCont>
                <HeaderSubtitle>{t('home.guest_header_subtitle')}</HeaderSubtitle>
              </HeaderSubCont>
            </HeaderContent>
          </SafeAreaView>
        </GradientHeader>

        <Content showsVerticalScrollIndicator={false}>
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideUpAnim }],
            }}
          >
            <WelcomeSection dark={isDarkMode}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <WelcomeMessage dark={isDarkMode}>
                  {t('home.guest_welcome_message', { name: user?.nombre || t('drawer.guest') })}
                </WelcomeMessage>
                <WelcomeName dark={isDarkMode}>
                  {t('home.guest_welcome_name')}
                </WelcomeName>
              </View>

              <PetAvatarContainer activeOpacity={1} dark={isDarkMode}>
                <PetAvatar
                  source={{
                    uri: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                  }}
                />
              </PetAvatarContainer>
            </WelcomeSection>

            <CardsGrid>
              {guestCardsData.map((card, index) => (
                <Animated.View
                  key={index}
                  style={{
                    opacity: fadeAnim,
                    transform: [{ scale: animateScale }],
                  }}
                >
                  <Card
                    onPress={() => navigation.navigate(card.screen, card.params || {})}
                    activeOpacity={0.9}
                    dark={isDarkMode}
                  >
                    <CardGradient colors={card.color} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                      <CardIcon>
                        <FontAwesome5 name={card.icon} size={28} color="#fff" />
                      </CardIcon>
                    </CardGradient>
                    <CardContent dark={isDarkMode}>
                      <CardTitle dark={isDarkMode}>{card.title}</CardTitle>
                      <CardDescription dark={isDarkMode}>{card.description}</CardDescription>
                    </CardContent>
                  </Card>
                </Animated.View>
              ))}
            </CardsGrid>
          </Animated.View>
        </Content>
      </Container>
    );
  }

  const especieLimpia = perfilActivo.especie ? perfilActivo.especie.toLowerCase().trim() : '';
  const esPerro = especieLimpia === 'canino' || especieLimpia === 'perro';
  const tieneCollar = !!perfilActivo.collar_id;
  const tieneClinica = !!contextoClinica?.clinica?.id;

  const cardsData = [
    ...(esPerro && tieneCollar
      ? [
          {
            icon: 'thermometer-half',
            title: t('home.card_collar_title'),
            description: t('home.card_collar_description'),
            color: ['#42a8a1', '#5dc1b9'],
            screen: 'Collar',
            params: { mascotaId: perfilActivo.id },
          },
        ]
      : []),
    {
      icon: 'user-alt',
      title: t('home.card_profile_title'),
      description: t('home.card_profile_description'),
      color: ['#5dc1b9', '#8ae0db'],
      screen: 'Profile',
    },
    {
      icon: 'cog',
      title: t('home.card_settings_title'),
      description: t('home.card_settings_description'),
      color: ['#239089', '#42a8a1'],
      screen: 'Ajustes',
    },
  ];

  return (
    <Container dark={isDarkMode}>
      <StatusBar style="light" backgroundColor="#42a8a1" />

      <GradientHeader colors={['#42a8a1', '#5dc1b9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <SafeAreaView>
          <HeaderContent>
            <HeaderRow>
              <MenuButton onPress={() => navigation.openDrawer()}>
                <Ionicons name="menu" size={28} color="#fff" />
              </MenuButton>

              <HeaderTitle>ANIMA</HeaderTitle>

              <TouchableOpacity onPress={() => navigation.navigate('Notificaciones')}>
                <Ionicons name="notifications" size={26} color="#fff" />
                {notifications > 0 && (
                  <NotificationBadge dark={isDarkMode}>
                    <NotificationText>{notifications}</NotificationText>
                  </NotificationBadge>
                )}
              </TouchableOpacity>
            </HeaderRow>

            <HeaderSubCont>
              <HeaderSubtitle>{t('home.header_subtitle')}</HeaderSubtitle>
            </HeaderSubCont>
          </HeaderContent>
        </SafeAreaView>
      </GradientHeader>

      <Content showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] }}>
          <WelcomeSection dark={isDarkMode}>
            <View>
              <WelcomeMessage dark={isDarkMode}>{t('home.welcome_back')}</WelcomeMessage>
              <WelcomeName dark={isDarkMode}>
                {t('home.ready_for_action', { name: perfilActivo.nombre })}
              </WelcomeName>
            </View>

            <PetAvatarContainer onPress={() => setModalVisible(true)} dark={isDarkMode}>
              <PetAvatar
                source={{
                  uri:
                    perfilActivo.foto_url ||
                    'https://cdn-icons-png.flaticon.com/512/616/616554.png',
                }}
              />
              <ChangePetIcon dark={isDarkMode}>
                <Ionicons name="swap-horizontal" size={14} color="#fff" />
              </ChangePetIcon>
            </PetAvatarContainer>
          </WelcomeSection>

          <CardsGrid>
            {cardsData.map((card, index) => (
              <Animated.View
                key={index}
                style={{ opacity: fadeAnim, transform: [{ scale: animateScale }] }}
              >
                <Card
                  onPress={() => navigation.navigate(card.screen, card.params || {})}
                  activeOpacity={0.9}
                  dark={isDarkMode}
                >
                  <CardGradient colors={card.color} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <CardIcon>
                      <FontAwesome5 name={card.icon} size={28} color="#fff" />
                    </CardIcon>
                  </CardGradient>
                  <CardContent dark={isDarkMode}>
                    <CardTitle dark={isDarkMode}>{card.title}</CardTitle>
                    <CardDescription dark={isDarkMode}>{card.description}</CardDescription>
                  </CardContent>
                </Card>
              </Animated.View>
            ))}
          </CardsGrid>
        </Animated.View>
      </Content>

      <FooterContainer>
        <BottomNavigation dark={isDarkMode}>
          <NavButton active={true}>
            <Ionicons name="home" size={24} color="#42a8a1" />
            <NavButtonText active={true} dark={isDarkMode}>{t('home.bottom_home')}</NavButtonText>
          </NavButton>

          <NavButton onPress={() => navigation.navigate('Reportes')}>
            <Ionicons name="document-text-outline" size={24} color={isDarkMode ? '#94a3b8' : '#999'} />
            <NavButtonText dark={isDarkMode}>{t('home.bottom_reports')}</NavButtonText>
          </NavButton>

          <NavButton style={{ opacity: 0 }} />

          <NavButton onPress={() => navigation.navigate('Eventos')}>
            <Ionicons name="calendar" size={24} color={isDarkMode ? '#94a3b8' : '#999'} />
            <NavButtonText dark={isDarkMode}>{t('home.bottom_events')}</NavButtonText>
          </NavButton>

          <NavButton onPress={() => navigation.navigate('Adiestramiento')}>
            <Ionicons name="paw" size={24} color={isDarkMode ? '#94a3b8' : '#999'} />
            <NavButtonText dark={isDarkMode}>{t('home.bottom_training')}</NavButtonText>
          </NavButton>
        </BottomNavigation>

        <QuickActionButton onPress={abrirModalClinica}>
          <ButtonNotch>
            <Ionicons name="business-outline" size={24} color="#fff" />
          </ButtonNotch>
        </QuickActionButton>
      </FooterContainer>

      <ChatbotButton>
        <TouchableOpacity onPress={() => navigation.navigate('Chatbot')}>
          <FontAwesome5 name="robot" size={26} color="#fff" />
        </TouchableOpacity>
      </ChatbotButton>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <ModalOverlay onPressOut={() => setModalVisible(false)}>
          <ModalContentContainer dark={isDarkMode}>
            <ModalHeader>
              <ModalTitle dark={isDarkMode}>{t('home.select_pet')}</ModalTitle>
              <CloseModalButton onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color={isDarkMode ? '#94a3b8' : '#ccc'} />
              </CloseModalButton>
            </ModalHeader>

            <FlatList
              data={perfilesMascotas}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <PetSelectItem
                  onPress={() => cambiarPerfilActivo(item)}
                  isActive={item.id === perfilActivo.id}
                  dark={isDarkMode}
                >
                  <PetSelectAvatar
                    source={{
                      uri:
                        item.foto_url ||
                        'https://cdn-icons-png.flaticon.com/512/616/616554.png',
                    }}
                  />
                  <PetSelectName dark={isDarkMode}>{item.nombre}</PetSelectName>
                  {item.id === perfilActivo.id && (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#4caf50"
                      style={{ marginLeft: 'auto' }}
                    />
                  )}
                </PetSelectItem>
              )}
            />

            <AddPetButton
              dark={isDarkMode}
              onPress={() => {
                setModalVisible(false);
                navigation.navigate('AgregarMascota');
              }}
            >
              <Ionicons name="add-circle-outline" size={24} color={isDarkMode ? '#86efac' : '#388e3c'} />
              <AddPetButtonText dark={isDarkMode}>{t('home.add_another_pet')}</AddPetButtonText>
            </AddPetButton>
          </ModalContentContainer>
        </ModalOverlay>
      </Modal>

      <Modal
        visible={clinicModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setClinicModalVisible(false)}
      >
        <ModalOverlay onPressOut={() => setClinicModalVisible(false)}>
          <ModalContentContainer dark={isDarkMode}>
            <ModalHeader>
              <ModalTitle dark={isDarkMode}>{t('home.clinic_info')}</ModalTitle>
              <CloseModalButton onPress={() => setClinicModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color={isDarkMode ? '#94a3b8' : '#ccc'} />
              </CloseModalButton>
            </ModalHeader>

            {tieneClinica ? (
              <View
                style={{
                  backgroundColor: isDarkMode ? '#052e2b' : '#ecfdf5',
                  borderRadius: 18,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: isDarkMode ? '#0f766e' : '#a7f3d0',
                  marginBottom: 16,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Ionicons name="business" size={20} color={isDarkMode ? '#99f6e4' : '#065f46'} />
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 16,
                      fontWeight: '700',
                      color: isDarkMode ? '#ccfbf1' : '#065f46',
                    }}
                  >
                    {t('home.linked_clinic')}
                  </Text>
                </View>

                <Text
                  style={{
                    color: isDarkMode ? '#f0fdfa' : '#065f46',
                    fontSize: 15,
                    fontWeight: '700',
                    marginBottom: 6,
                  }}
                >
                  {contextoClinica?.clinica?.nombre}
                </Text>

                <Text
                  style={{
                    color: isDarkMode ? '#99f6e4' : '#047857',
                    fontSize: 14,
                    lineHeight: 20,
                  }}
                >
                  {contextoClinica?.clinica?.direccion || t('home.no_address_registered')}
                </Text>
              </View>
            ) : (
              <View
                style={{
                  backgroundColor: isDarkMode ? '#3b1d0a' : '#fff7ed',
                  borderRadius: 18,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: isDarkMode ? '#92400e' : '#fdba74',
                  marginBottom: 16,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 16,
                      fontWeight: '700',
                      color: isDarkMode ? '#fdba74' : '#9a3412',
                    }}
                  >
                    {t('home.not_belongs_clinic')}
                  </Text>
                </View>

                <Text
                  style={{
                    color: isDarkMode ? '#fed7aa' : '#9a3412',
                    fontSize: 14,
                    lineHeight: 21,
                  }}
                >
                  {contextoClinica?.mensaje || t('home.not_belongs_clinic_message')}
                </Text>
              </View>
            )}

            {tieneClinica ? (
              <TouchableOpacity
                onPress={() => {
                  setClinicModalVisible(false);
                  navigation.navigate('Teleconsulta');
                }}
                style={{
                  backgroundColor: '#42a8a1',
                  paddingVertical: 13,
                  borderRadius: 14,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
                  {t('home.go_to_televet')}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setClinicModalVisible(false);
                  navigation.navigate('AgregarMascota');
                }}
                style={{
                  backgroundColor: '#f59e0b',
                  paddingVertical: 13,
                  borderRadius: 14,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
                  {t('home.link_pet_or_collar')}
                </Text>
              </TouchableOpacity>
            )}
          </ModalContentContainer>
        </ModalOverlay>
      </Modal>
    </Container>
  );
};

export default HomeScreen;
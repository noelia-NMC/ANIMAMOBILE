import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Alert,
  Linking,
  ActivityIndicator,
  RefreshControl,
  View,
  Text,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import i18n from '../../config/i18n';
import { useSettings } from '../../context/SettingsContext';

import {
  crearTeleconsulta,
  getTeleconsultasDelPropietario,
  cancelarTeleconsulta,
} from '../../services/teleconsultaService';

import {
  getMisPerfiles,
  getContextoClinicaPerfil,
} from '../../services/perfilMascotaService';

import {
  Container,
  Header,
  HeaderContent,
  HeaderLeft,
  BackButton,
  HeaderTitleContainer,
  HeaderTitle,
  HeaderSubtitle,
  ScrollContainer,
  FormSection,
  FormCard,
  FormCardBackground,
  FormHeader,
  FormIconContainer,
  FormTitle,
  FormSubtitle,
  InputGroup,
  Label,
  PickerContainer,
  Input,
  SubmitButton,
  SubmitButtonGradient,
  SubmitButtonText,
  SectionContainer,
  SectionHeader,
  SectionIconContainer,
  SectionTitleContainer,
  SectionTitle,
  SectionSubtitle,
  ConsultaCard,
  ConsultaCardBackground,
  CardHeader,
  CardTitleContainer,
  CardTitle,
  CardDate,
  StatusContainer,
  StatusPill,
  StatusText,
  InfoContainer,
  InfoRow,
  InfoIconContainer,
  InfoTextContainer,
  InfoLabel,
  InfoText,
  VideoCallButton,
  VideoCallGradient,
  VideoCallButtonText,
  EmptyStateContainer,
  EmptyStateIconContainer,
  EmptyStateTitle,
  EmptyStateText,
  EmptyStateButton,
  EmptyStateButtonText,
  LoadingContainer,
  LoadingIconContainer,
  LoadingText,
  SearchContainer,
  SearchCard,
  SearchInput,
  FiltersContainer,
  FilterButton,
  FilterButtonText,
  ActiveFilterDot,
  FilterRow,
  ClearFiltersButton,
  ClearFiltersText,
  ResultsContainer,
  ResultsText,
  ConsultasListContainer,
  ConsultasInnerContent,
} from '../../styles/TeleconsultaStyles';

const normalizarEstado = (estado) => (estado || '').toString().trim().toLowerCase();

const sanitizeMeetLink = (rawLink) => {
  let url = String(rawLink || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\u200B/g, '');

  if (!url) return '';

  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }

  return url.trim();
};

const obtenerMeetLink = (item) => {
  const link =
    item?.meet_link ??
    item?.meetLink ??
    item?.link_meet ??
    item?.meet_url ??
    item?.google_meet_link ??
    item?.videollamada_link ??
    item?.video_link ??
    '';

  return sanitizeMeetLink(link);
};

export default function TeleconsultaScreen({ navigation }) {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings?.theme === 'dark';

  const [motivo, setMotivo] = useState('');
  const [consultas, setConsultas] = useState([]);
  const [misMascotas, setMisMascotas] = useState([]);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);
  const [contextoClinica, setContextoClinica] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [openingLinkId, setOpeningLinkId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroMascota, setFiltroMascota] = useState('todas');
  const [filtroFecha, setFiltroFecha] = useState('todas');

  const cargarContextoClinica = useCallback(async (perfilId) => {
    if (!perfilId) {
      setContextoClinica(null);
      return;
    }

    try {
      const data = await getContextoClinicaPerfil(perfilId);
      setContextoClinica(data);
    } catch (error) {
      console.error('❌ Error al cargar contexto de clínica:', error);
      setContextoClinica(null);
    }
  }, []);

  const cargarDatos = useCallback(async () => {
    try {
      const [resConsultas, resMascotas] = await Promise.all([
        getTeleconsultasDelPropietario(),
        getMisPerfiles(),
      ]);

      const consultasData = Array.isArray(resConsultas?.data) ? resConsultas.data : [];
      const mascotasData = Array.isArray(resMascotas) ? resMascotas : [];

      setConsultas(consultasData);
      setMisMascotas(mascotasData);

      let perfilInicial = mascotaSeleccionada;
      if (!perfilInicial && mascotasData.length > 0) {
        perfilInicial = mascotasData[0].id;
        setMascotaSeleccionada(mascotasData[0].id);
      }

      if (perfilInicial) {
        await cargarContextoClinica(perfilInicial);
      } else {
        setContextoClinica(null);
      }
    } catch (error) {
      console.error('❌ Error al cargar datos:', error);
      Alert.alert(
        t('teleconsulta.error_title'),
        error?.response?.data?.message || t('teleconsulta.load_data_error')
      );
    }
  }, [mascotaSeleccionada, cargarContextoClinica, t]);

  useEffect(() => {
    setIsLoading(true);
    cargarDatos().finally(() => setIsLoading(false));
  }, [cargarDatos]);

  useEffect(() => {
    if (mascotaSeleccionada) {
      cargarContextoClinica(mascotaSeleccionada);
    }
  }, [mascotaSeleccionada, cargarContextoClinica]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    cargarDatos().finally(() => setRefreshing(false));
  }, [cargarDatos]);

  const handleEnviar = async () => {
    if (!mascotaSeleccionada) {
      Alert.alert(
        t('teleconsulta.attention_title'),
        t('teleconsulta.need_pet_before_request')
      );
      return;
    }

    if (!contextoClinica?.puedeSolicitarTeleconsulta) {
      Alert.alert(
        t('teleconsulta.unavailable_title'),
        contextoClinica?.mensaje || t('teleconsulta.unavailable_message')
      );
      return;
    }

    if (!motivo.trim()) {
      Alert.alert(
        t('teleconsulta.attention_title'),
        t('teleconsulta.reason_required')
      );
      return;
    }

    if (motivo.trim().length < 10) {
      Alert.alert(
        t('teleconsulta.attention_title'),
        t('teleconsulta.reason_min')
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await crearTeleconsulta({
        mascota_id: mascotaSeleccionada,
        motivo: motivo.trim(),
      });

      setMotivo('');

      Alert.alert(
        t('teleconsulta.success_title'),
        t('teleconsulta.success_message', {
          clinic: contextoClinica?.clinica?.nombre || t('home.linked_clinic'),
        }),
        [{ text: t('teleconsulta.understood'), onPress: () => onRefresh() }]
      );
    } catch (error) {
      console.error('❌ Error al crear consulta:', error);
      Alert.alert(
        t('teleconsulta.error_title'),
        error?.response?.data?.message || t('teleconsulta.send_error')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelarConsulta = (consultaId) => {
    Alert.alert(
      t('teleconsulta.cancel_title'),
      t('teleconsulta.cancel_message'),
      [
        { text: t('teleconsulta.no'), style: 'cancel' },
        {
          text: t('teleconsulta.yes_cancel'),
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelarTeleconsulta(consultaId);
              Alert.alert(
                t('teleconsulta.cancelled_title'),
                t('teleconsulta.cancelled_message')
              );
              onRefresh();
            } catch (error) {
              Alert.alert(
                t('teleconsulta.error_title'),
                error?.response?.data?.message || t('teleconsulta.cancel_consult')
              );
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return t('teleconsulta.invalid_date');
      return date.toLocaleString(i18n.language === 'en' ? 'en-US' : 'es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return t('teleconsulta.invalid_date');
    }
  };

  const getStatusDisplayName = (estado) => {
    const statusNames = {
      pendiente: t('teleconsulta.pending'),
      aceptada: t('teleconsulta.accepted'),
      finalizada: t('teleconsulta.completed'),
      rechazada: t('teleconsulta.rejected'),
      cancelada: t('teleconsulta.cancelled'),
    };
    const key = normalizarEstado(estado);
    return statusNames[key] || (estado || t('teleconsulta.unknown'));
  };

  const tryOpenUrl = async (url) => {
    try {
      await Linking.openURL(url);
      return true;
    } catch (error) {
      console.warn('⚠️ openURL falló:', error?.message);
      return false;
    }
  };

  const handleOpenVideoCall = async (meetLink, consultaId = null) => {
    const url = sanitizeMeetLink(meetLink);

    if (!url) {
      Alert.alert(t('teleconsulta.error_title'), t('teleconsulta.no_video_link'));
      return;
    }

    if (openingLinkId === consultaId) return;

    try {
      setOpeningLinkId(consultaId);

      let opened = await tryOpenUrl(url);

      if (!opened) {
        const browserUrl = url.replace(/^http:\/\//i, 'https://');
        opened = await tryOpenUrl(browserUrl);
      }

      if (!opened && Platform.OS === 'android') {
        const encoded = encodeURI(url);
        opened = await tryOpenUrl(encoded);
      }

      if (!opened) {
        Alert.alert(
          t('teleconsulta.open_link_error_title'),
          t('teleconsulta.open_link_error_message')
        );
      }
    } catch (error) {
      console.error('❌ Error al abrir videollamada:', error);
      Alert.alert(t('teleconsulta.error_title'), t('teleconsulta.video_error'));
    } finally {
      setOpeningLinkId(null);
    }
  };

  const consultasFiltradas = useMemo(() => {
    return (Array.isArray(consultas) ? consultas : []).filter((consulta) => {
      if (!consulta) return false;

      const estadoNorm = normalizarEstado(consulta.estado);
      const searchTerm = searchQuery.toLowerCase();

      const matchesSearch =
        searchQuery === '' ||
        (consulta.motivo && consulta.motivo.toLowerCase().includes(searchTerm)) ||
        (consulta.nombre_mascota && consulta.nombre_mascota.toLowerCase().includes(searchTerm)) ||
        (consulta.veterinario_nombre &&
          consulta.veterinario_nombre.toLowerCase().includes(searchTerm)) ||
        (consulta.clinica_nombre && consulta.clinica_nombre.toLowerCase().includes(searchTerm));

      const matchesEstado =
        filtroEstado === 'todos' || estadoNorm === normalizarEstado(filtroEstado);

      const matchesMascota =
        filtroMascota === 'todas' ||
        (consulta.mascota_id && consulta.mascota_id.toString() === filtroMascota);

      let matchesFecha = true;
      if (filtroFecha !== 'todas' && consulta.fecha) {
        try {
          const fechaConsulta = new Date(consulta.fecha);
          const hoy = new Date();
          const unaSemanaAtras = new Date(hoy.getTime() - 7 * 24 * 60 * 60 * 1000);
          const unMesAtras = new Date(hoy.getTime() - 30 * 24 * 60 * 60 * 1000);

          switch (filtroFecha) {
            case 'hoy':
              matchesFecha = fechaConsulta.toDateString() === hoy.toDateString();
              break;
            case 'semana':
              matchesFecha = fechaConsulta >= unaSemanaAtras;
              break;
            case 'mes':
              matchesFecha = fechaConsulta >= unMesAtras;
              break;
            default:
              matchesFecha = true;
          }
        } catch {
          matchesFecha = true;
        }
      }

      return matchesSearch && matchesEstado && matchesMascota && matchesFecha;
    });
  }, [consultas, searchQuery, filtroEstado, filtroMascota, filtroFecha]);

  const limpiarFiltros = () => {
    setSearchQuery('');
    setFiltroEstado('todos');
    setFiltroMascota('todas');
    setFiltroFecha('todas');
  };

  const hayFiltrosActivos =
    searchQuery !== '' ||
    filtroEstado !== 'todos' ||
    filtroMascota !== 'todas' ||
    filtroFecha !== 'todas';

  const renderConsultaCard = (item) => {
    if (!item) return null;

    const estadoNorm = normalizarEstado(item.estado);
    const meetLink = obtenerMeetLink(item);
    const puedeUnirse = estadoNorm === 'aceptada' && meetLink.length > 0;
    const isOpeningThis = openingLinkId === item.id;

    return (
      <ConsultaCard key={item.id} estado={estadoNorm} activeOpacity={0.92} isDark={isDark}>
        <ConsultaCardBackground estado={estadoNorm} />

        <CardHeader>
          <CardTitleContainer>
            <CardTitle numberOfLines={1} isDark={isDark}>
              {t('teleconsulta.consult_for', {
                name: item.nombre_mascota || t('teleconsulta.pet_default'),
              })}
            </CardTitle>
            <CardDate numberOfLines={1} isDark={isDark}>
              {formatDate(item.fecha)}
            </CardDate>
          </CardTitleContainer>

          <StatusContainer>
            <StatusPill estado={estadoNorm}>
              <StatusText>{getStatusDisplayName(estadoNorm)}</StatusText>
            </StatusPill>
          </StatusContainer>
        </CardHeader>

        <InfoContainer>
          <InfoRow isDark={isDark}>
            <InfoIconContainer>
              <Ionicons name="business" size={14} color="#ffffff" />
            </InfoIconContainer>
            <InfoTextContainer>
              <InfoLabel isDark={isDark}>{t('teleconsulta.clinic')}</InfoLabel>
              <InfoText numberOfLines={2} isDark={isDark}>
                {item.clinica_nombre || t('teleconsulta.no_clinic')}
              </InfoText>
            </InfoTextContainer>
          </InfoRow>

          {item.clinica_direccion ? (
            <InfoRow isDark={isDark}>
              <InfoIconContainer>
                <Ionicons name="location" size={14} color="#ffffff" />
              </InfoIconContainer>
              <InfoTextContainer>
                <InfoLabel isDark={isDark}>{t('teleconsulta.location')}</InfoLabel>
                <InfoText numberOfLines={2} isDark={isDark}>
                  {item.clinica_direccion}
                </InfoText>
              </InfoTextContainer>
            </InfoRow>
          ) : null}

          <InfoRow isDark={isDark}>
            <InfoIconContainer>
              <Ionicons name="document-text" size={14} color="#ffffff" />
            </InfoIconContainer>
            <InfoTextContainer>
              <InfoLabel isDark={isDark}>{t('teleconsulta.reason')}</InfoLabel>
              <InfoText numberOfLines={3} isDark={isDark}>
                {item.motivo || t('teleconsulta.no_description')}
              </InfoText>
            </InfoTextContainer>
          </InfoRow>

          {item.veterinario_nombre ? (
            <InfoRow isDark={isDark}>
              <InfoIconContainer>
                <Ionicons name="medical" size={14} color="#ffffff" />
              </InfoIconContainer>
              <InfoTextContainer>
                <InfoLabel isDark={isDark}>{t('teleconsulta.veterinarian')}</InfoLabel>
                <InfoText numberOfLines={1} isDark={isDark}>
                  Dr. {item.veterinario_nombre}
                </InfoText>
              </InfoTextContainer>
            </InfoRow>
          ) : null}
        </InfoContainer>

        {puedeUnirse ? (
          <VideoCallButton
            activeOpacity={0.9}
            onPress={() => handleOpenVideoCall(meetLink, item.id)}
            disabled={isOpeningThis}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ opacity: isOpeningThis ? 0.7 : 1 }}
          >
            <VideoCallGradient pointerEvents="none">
              {isOpeningThis ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Ionicons name="videocam" size={18} color="#ffffff" />
              )}
              <VideoCallButtonText>
                {isOpeningThis ? t('teleconsulta.opening') : t('teleconsulta.join_video_call')}
              </VideoCallButtonText>
            </VideoCallGradient>
          </VideoCallButton>
        ) : null}

        {estadoNorm === 'pendiente' ? (
          <SubmitButton onPress={() => handleCancelarConsulta(item.id)} style={{ marginTop: 10 }}>
            <SubmitButtonGradient colors={['#ef4444', '#dc2626']}>
              <Ionicons name="close-circle" size={18} color="#ffffff" />
              <SubmitButtonText>{t('teleconsulta.cancel_consult')}</SubmitButtonText>
            </SubmitButtonGradient>
          </SubmitButton>
        ) : null}
      </ConsultaCard>
    );
  };

  const EmptyConsultas = () => (
    <EmptyStateContainer isDark={isDark}>
      <EmptyStateIconContainer isDark={isDark}>
        <Ionicons name="medical-outline" size={42} color="#94a3b8" />
      </EmptyStateIconContainer>
      <EmptyStateTitle isDark={isDark}>
        {hayFiltrosActivos ? t('teleconsulta.no_consults_found') : t('teleconsulta.no_consults')}
      </EmptyStateTitle>
      <EmptyStateText isDark={isDark}>
        {hayFiltrosActivos
          ? t('teleconsulta.no_consults_filters')
          : t('teleconsulta.no_consults_message')}
      </EmptyStateText>

      {hayFiltrosActivos ? (
        <EmptyStateButton onPress={limpiarFiltros}>
          <EmptyStateButtonText>{t('teleconsulta.clear_filters')}</EmptyStateButtonText>
        </EmptyStateButton>
      ) : null}
    </EmptyStateContainer>
  );

  const EmptyMascotas = () => (
    <EmptyStateContainer isDark={isDark}>
      <EmptyStateIconContainer isDark={isDark}>
        <Ionicons name="paw-outline" size={42} color="#94a3b8" />
      </EmptyStateIconContainer>
      <EmptyStateTitle isDark={isDark}>{t('teleconsulta.register_pet_title')}</EmptyStateTitle>
      <EmptyStateText isDark={isDark}>
        {t('teleconsulta.register_pet_message')}
      </EmptyStateText>
      <EmptyStateButton onPress={() => navigation.navigate('AgregarMascota')}>
        <EmptyStateButtonText>{t('teleconsulta.register_pet_button')}</EmptyStateButtonText>
      </EmptyStateButton>
    </EmptyStateContainer>
  );

  if (isLoading) {
    return (
      <Container isDark={isDark}>
        <LoadingContainer isDark={isDark}>
          <LoadingIconContainer>
            <ActivityIndicator size="large" color="#ffffff" />
          </LoadingIconContainer>
          <LoadingText isDark={isDark}>{t('teleconsulta.loading')}</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  return (
    <Container isDark={isDark}>
      <Header>
        <HeaderContent>
          <HeaderLeft>
            <BackButton onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </BackButton>

            <HeaderTitleContainer>
              <HeaderTitle>{t('teleconsulta.title')}</HeaderTitle>
              <HeaderSubtitle>{t('teleconsulta.subtitle')}</HeaderSubtitle>
            </HeaderTitleContainer>
          </HeaderLeft>
        </HeaderContent>
      </Header>

      <ScrollContainer
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#42a8a1']}
            tintColor="#42a8a1"
          />
        }
      >
        <FormSection>
          <FormCard isDark={isDark}>
            <FormCardBackground />

            <FormHeader>
              <FormIconContainer>
                <Ionicons name="videocam" size={22} color="#ffffff" />
              </FormIconContainer>
              <FormTitle isDark={isDark}>{t('teleconsulta.new_consult')}</FormTitle>
              <FormSubtitle isDark={isDark}>{t('teleconsulta.new_consult_subtitle')}</FormSubtitle>
            </FormHeader>

            {misMascotas.length > 0 ? (
              <>
                <InputGroup>
                  <Label isDark={isDark}>{t('teleconsulta.select_pet')}</Label>
                  <PickerContainer isDark={isDark}>
                    <Picker
                      selectedValue={mascotaSeleccionada}
                      onValueChange={(itemValue) => setMascotaSeleccionada(itemValue)}
                      dropdownIconColor={isDark ? '#f1f5f9' : '#1e293b'}
                      style={{ color: isDark ? '#f1f5f9' : '#1e293b' }}
                    >
                      {misMascotas.map((mascota) => (
                        <Picker.Item
                          key={mascota.id}
                          label={`${mascota.nombre} (${mascota.especie || t('teleconsulta.pet_default')})`}
                          value={mascota.id}
                        />
                      ))}
                    </Picker>
                  </PickerContainer>
                </InputGroup>

                {contextoClinica?.clinica ? (
                  <View
                    style={{
                      backgroundColor: isDark ? '#052e2b' : '#ecfdf5',
                      borderRadius: 14,
                      padding: 12,
                      marginBottom: 12,
                      borderWidth: 1,
                      borderColor: isDark ? '#115e59' : '#a7f3d0',
                    }}
                  >
                    <Text style={{ fontWeight: '700', color: isDark ? '#d1fae5' : '#065f46', fontSize: 14 }}>
                      {t('teleconsulta.linked_clinic')}
                    </Text>
                    <Text style={{ marginTop: 4, color: isDark ? '#d1fae5' : '#065f46', fontSize: 13 }}>
                      {contextoClinica.clinica.nombre}
                    </Text>
                    <Text style={{ marginTop: 2, color: isDark ? '#a7f3d0' : '#047857', fontSize: 12 }}>
                      {contextoClinica.clinica.direccion || t('teleconsulta.no_clinic_address')}
                    </Text>
                  </View>
                ) : (
                  <View
                    style={{
                      backgroundColor: isDark ? '#3b1d0a' : '#fff7ed',
                      borderRadius: 14,
                      padding: 12,
                      marginBottom: 12,
                      borderWidth: 1,
                      borderColor: isDark ? '#9a3412' : '#fdba74',
                    }}
                  >
                    <Text style={{ fontWeight: '700', color: isDark ? '#fdba74' : '#9a3412', fontSize: 14 }}>
                      {t('teleconsulta.no_clinic_yet')}
                    </Text>
                    <Text
                      style={{
                        marginTop: 4,
                        color: isDark ? '#fed7aa' : '#9a3412',
                        lineHeight: 18,
                        fontSize: 12,
                      }}
                    >
                      {contextoClinica?.mensaje || t('teleconsulta.no_clinic_message')}
                    </Text>
                  </View>
                )}

                <InputGroup>
                  <Label isDark={isDark}>{t('teleconsulta.reason_label')}</Label>
                  <Input
                    isDark={isDark}
                    placeholder={t('teleconsulta.reason_placeholder')}
                    value={motivo}
                    onChangeText={setMotivo}
                    multiline
                    numberOfLines={3}
                    placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
                    maxLength={500}
                  />
                  <InfoText
                    style={{
                      fontSize: 11,
                      color: isDark ? '#94a3b8' : '#94a3b8',
                      marginTop: 6,
                    }}
                    isDark={isDark}
                  >
                    {motivo.length}/500 {t('teleconsulta.characters_suffix')}
                  </InfoText>
                </InputGroup>

                <SubmitButton
                  onPress={handleEnviar}
                  disabled={
                    isSubmitting ||
                    !motivo.trim() ||
                    motivo.trim().length < 10 ||
                    !contextoClinica?.puedeSolicitarTeleconsulta
                  }
                  style={{
                    opacity:
                      isSubmitting ||
                      !motivo.trim() ||
                      motivo.trim().length < 10 ||
                      !contextoClinica?.puedeSolicitarTeleconsulta
                        ? 0.6
                        : 1,
                  }}
                >
                  <SubmitButtonGradient colors={['#42a8a1', '#5dc1b9']}>
                    {isSubmitting ? (
                      <>
                        <ActivityIndicator color="#ffffff" size="small" />
                        <SubmitButtonText>{t('teleconsulta.sending')}</SubmitButtonText>
                      </>
                    ) : (
                      <>
                        <Ionicons name="send" size={18} color="#ffffff" />
                        <SubmitButtonText>{t('teleconsulta.request_consult')}</SubmitButtonText>
                      </>
                    )}
                  </SubmitButtonGradient>
                </SubmitButton>
              </>
            ) : (
              <EmptyMascotas />
            )}
          </FormCard>
        </FormSection>

        {consultas.length > 0 ? (
          <SearchContainer>
            <SearchCard isDark={isDark}>
              <SearchInput
                isDark={isDark}
                placeholder={t('teleconsulta.search_placeholder')}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              />

              <FiltersContainer>
                <FilterRow>
                  <FilterButton
                    isDark={isDark}
                    isActive={filtroEstado !== 'todos'}
                    onPress={() => {
                      const estados = [
                        'todos',
                        'pendiente',
                        'aceptada',
                        'finalizada',
                        'rechazada',
                        'cancelada',
                      ];
                      const currentIndex = estados.indexOf(filtroEstado);
                      const nextIndex = (currentIndex + 1) % estados.length;
                      setFiltroEstado(estados[nextIndex]);
                    }}
                  >
                    <Ionicons
                      name="pulse"
                      size={14}
                      color={filtroEstado !== 'todos' ? '#ffffff' : '#42a8a1'}
                    />
                    <FilterButtonText isActive={filtroEstado !== 'todos'}>
                      {filtroEstado === 'todos'
                        ? t('teleconsulta.state')
                        : getStatusDisplayName(filtroEstado)}
                    </FilterButtonText>
                    {filtroEstado !== 'todos' ? <ActiveFilterDot /> : null}
                  </FilterButton>

                  <FilterButton
                    isDark={isDark}
                    isActive={filtroMascota !== 'todas'}
                    onPress={() => {
                      const opciones = ['todas', ...misMascotas.map((m) => m.id.toString())];
                      const currentIndex = opciones.indexOf(filtroMascota);
                      const nextIndex = (currentIndex + 1) % opciones.length;
                      setFiltroMascota(opciones[nextIndex]);
                    }}
                  >
                    <Ionicons
                      name="paw"
                      size={14}
                      color={filtroMascota !== 'todas' ? '#ffffff' : '#42a8a1'}
                    />
                    <FilterButtonText isActive={filtroMascota !== 'todas'}>
                      {filtroMascota === 'todas'
                        ? t('teleconsulta.pet')
                        : misMascotas.find((m) => m.id.toString() === filtroMascota)?.nombre ||
                          t('teleconsulta.pet')}
                    </FilterButtonText>
                    {filtroMascota !== 'todas' ? <ActiveFilterDot /> : null}
                  </FilterButton>

                  <FilterButton
                    isDark={isDark}
                    isActive={filtroFecha !== 'todas'}
                    onPress={() => {
                      const fechas = ['todas', 'hoy', 'semana', 'mes'];
                      const currentIndex = fechas.indexOf(filtroFecha);
                      const nextIndex = (currentIndex + 1) % fechas.length;
                      setFiltroFecha(fechas[nextIndex]);
                    }}
                  >
                    <Ionicons
                      name="calendar"
                      size={14}
                      color={filtroFecha !== 'todas' ? '#ffffff' : '#42a8a1'}
                    />
                    <FilterButtonText isActive={filtroFecha !== 'todas'}>
                      {filtroFecha === 'todas'
                        ? t('teleconsulta.date')
                        : filtroFecha === 'hoy'
                          ? t('teleconsulta.today')
                          : filtroFecha === 'semana'
                            ? t('teleconsulta.week')
                            : t('teleconsulta.month')}
                    </FilterButtonText>
                    {filtroFecha !== 'todas' ? <ActiveFilterDot /> : null}
                  </FilterButton>
                </FilterRow>

                {hayFiltrosActivos ? (
                  <ClearFiltersButton isDark={isDark} onPress={limpiarFiltros}>
                    <Ionicons name="close-circle" size={14} color="#ef4444" />
                    <ClearFiltersText>{t('teleconsulta.clear_filters')}</ClearFiltersText>
                  </ClearFiltersButton>
                ) : null}
              </FiltersContainer>
            </SearchCard>
          </SearchContainer>
        ) : null}

        <SectionContainer>
          <SectionHeader isDark={isDark}>
            <SectionIconContainer>
              <Ionicons name="list" size={18} color="#ffffff" />
            </SectionIconContainer>
            <SectionTitleContainer>
              <SectionTitle isDark={isDark}>
                {t('teleconsulta.my_consults')} ({consultasFiltradas.length})
              </SectionTitle>
              <SectionSubtitle isDark={isDark}>
                {hayFiltrosActivos
                  ? t('teleconsulta.showing_results', {
                      filtered: consultasFiltradas.length,
                      total: consultas.length,
                    })
                  : t('teleconsulta.history')}
              </SectionSubtitle>
            </SectionTitleContainer>
          </SectionHeader>

          {consultasFiltradas.length === 0 ? (
            <EmptyConsultas />
          ) : (
            <>
              {hayFiltrosActivos ? (
                <ResultsContainer isDark={isDark}>
                  <ResultsText isDark={isDark}>
                    {consultasFiltradas.length === 1
                      ? t('teleconsulta.results_found_one', { count: consultasFiltradas.length })
                      : t('teleconsulta.results_found_other', { count: consultasFiltradas.length })}
                  </ResultsText>
                </ResultsContainer>
              ) : null}

              <ConsultasListContainer>
                <ConsultasInnerContent>
                  {consultasFiltradas.map(renderConsultaCard)}
                </ConsultasInnerContent>
              </ConsultasListContainer>
            </>
          )}
        </SectionContainer>
      </ScrollContainer>
    </Container>
  );
}
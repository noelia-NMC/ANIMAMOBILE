import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ScrollView,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Linking,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ref, onValue, update } from 'firebase/database';
import { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../../context/SettingsContext';

import { db } from '../../../config/firebaseConfig';
import {
  Container,
  MapContainer,
  StyledMap,
  ModalBackdrop,
  ModalCenteredView,
  FloatingCard,
  ModalHeader,
  ModalScrollArea,
  ModalFooter,
  CloseModalButton,
  HeaderCornerAvatar,
  HeaderCornerEmoji,
  StatusChip,
  StatusText,
  DescriptionText,
  InfoRow,
  InfoIcon,
  InfoText,
  ActionButtons,
  ContactButtons,
  HelpButton,
  CancelButton,
  ButtonText,
  BottomSheet,
  SheetTitle,
  RescatesList,
  RescateCard,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
  TimeText,
  DistanceText,
  EmptyState,
  EmptyIcon,
  EmptyTitle,
  EmptySubtitle,
  LoadingContainer,
  LoadingText,
  TransportModes,
  TransportBtn,
  TransportText,
  RouteInfoContainer,
  RouteInfoText,
  LoadingRouteContainer,
  ModalSection,
  ModalSectionTitle,
  Divider,
  AnimalAvatar,
  AnimalInitial,
  colors,
} from '../../../styles/RescatesStyles';

const DEFAULT_LOCATION = { latitude: -17.3935, longitude: -66.1570 };

const RescatesActivosTab = ({ userProfile, showMapView = true }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';

  const TRANSPORT_MODES = useMemo(
    () => ({
      driving: {
        icon: 'car',
        label: t('rescues.active.transport.car'),
        color: '#3b82f6',
        osrmUrl: 'https://router.project-osrm.org/route/v1/driving',
        lineDashPattern: null,
      },
      walking: {
        icon: 'walk',
        label: t('rescues.active.transport.walk'),
        color: '#10b981',
        osrmUrl: 'https://router.project-osrm.org/route/v1/foot',
        lineDashPattern: [10, 10],
      },
      cycling: {
        icon: 'bicycle',
        label: t('rescues.active.transport.bike'),
        color: '#f59e0b',
        osrmUrl: 'https://router.project-osrm.org/route/v1/bike',
        lineDashPattern: null,
      },
      motorcycle: {
        icon: 'flash',
        label: t('rescues.active.transport.motorcycle'),
        color: '#8b5cf6',
        osrmUrl: 'https://router.project-osrm.org/route/v1/driving',
        lineDashPattern: null,
      },
    }),
    [t]
  );

  const [rescatesActivos, setRescatesActivos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState(DEFAULT_LOCATION);
  const [selectedRescate, setSelectedRescate] = useState(null);
  const [selectedTransport, setSelectedTransport] = useState('driving');
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [showDirections, setShowDirections] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const mapRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setUserLocation(DEFAULT_LOCATION);
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
          timeout: 12000,
        });

        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } catch {
        setUserLocation(DEFAULT_LOCATION);
      }
    })();
  }, []);

  useEffect(() => {
    const rescatesRef = ref(db, 'rescates');

    const unsubscribe = onValue(
      rescatesRef,
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setRescatesActivos([]);
          setLoading(false);
          setRefreshing(false);
          return;
        }

        const lista = Object.entries(data)
          .filter(([_, r]) => {
            const lat = r?.ubicacion?.lat;
            const lng = r?.ubicacion?.lng;

            return (
              r?.estado === 'pendiente' &&
              r?.activo !== false &&
              typeof lat === 'number' &&
              typeof lng === 'number'
            );
          })
          .map(([id, r]) => ({ id, ...r, fechaOriginal: r.fecha }))
          .sort((a, b) => (b.fechaOriginal || 0) - (a.fechaOriginal || 0));

        setRescatesActivos(lista);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error escuchando rescates activos:', error);
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
  }, []);

  const calcularDistancia = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }, []);

  const getTimeAgo = useCallback(
    (fecha) => {
      if (!fecha) return t('rescues.common.date_not_available');

      const then = new Date(fecha);
      if (Number.isNaN(then.getTime())) return t('rescues.common.invalid_date');

      const mins = Math.floor((Date.now() - then.getTime()) / 60000);

      if (mins < 1) return t('rescues.common.just_now');
      if (mins < 60) return t('rescues.common.minutes_ago', { count: mins });
      if (mins < 1440) return t('rescues.common.hours_ago', { count: Math.floor(mins / 60) });

      const days = Math.floor(mins / 1440);
      if (days === 1) return t('rescues.common.one_day_ago');
      if (days < 7) return t('rescues.common.days_ago', { count: days });

      return t('rescues.common.weeks_ago', { count: Math.floor(days / 7) });
    },
    [t]
  );

  const getAnimalInitial = useCallback((descripcion = '') => {
    const d = descripcion.toLowerCase();

    if (d.includes('perro') || d.includes('dog') || d.includes('cachorro') || d.includes('puppy')) return '🐕';
    if (d.includes('gato') || d.includes('cat') || d.includes('gatito') || d.includes('kitten')) return '🐱';
    if (d.includes('ave') || d.includes('bird') || d.includes('pájaro') || d.includes('pajaro')) return '🐦';

    return '🐾';
  }, []);

  const obtenerTextoContacto = useCallback(
    (rescate) => {
      const w = rescate?.contacto?.whatsapp;
      const e = rescate?.contacto?.email;

      if (w && e) return t('rescues.active.contact_both');
      if (w) return t('rescues.active.contact_whatsapp');
      if (e) return t('rescues.active.contact_email');

      return t('rescues.active.contact_none');
    },
    [t]
  );

  const getRoute = useCallback(
    async (destLat, destLng, transportMode = 'driving') => {
      if (!userLocation || loadingRoute) return;

      try {
        setLoadingRoute(true);

        const mode = TRANSPORT_MODES[transportMode];
        const url = `${mode.osrmUrl}/${userLocation.longitude},${userLocation.latitude};${destLng},${destLat}`;

        const response = await axios.get(url, {
          params: { overview: 'full', geometries: 'geojson' },
          timeout: 15000,
        });

        const route = response?.data?.routes?.[0];

        if (!route?.geometry?.coordinates?.length) {
          throw new Error('No route');
        }

        const coordinates = route.geometry.coordinates.map((coord) => ({
          latitude: coord[1],
          longitude: coord[0],
        }));

        setRouteCoordinates(coordinates);
        setRouteInfo({
          distance: `${(route.distance / 1000).toFixed(1)} km`,
          duration: `${Math.max(1, Math.round(route.duration / 60))} min`,
          mode: transportMode,
        });
        setShowDirections(true);

        setTimeout(() => {
          mapRef.current?.fitToCoordinates(
            [
              { latitude: userLocation.latitude, longitude: userLocation.longitude },
              { latitude: destLat, longitude: destLng },
              ...coordinates,
            ],
            {
              edgePadding: { top: 120, right: 70, bottom: 220, left: 70 },
              animated: true,
            }
          );
        }, 500);
      } catch (error) {
        console.error('Error obteniendo ruta:', error);
        Alert.alert(
          t('rescues.active.route_unavailable_title'),
          t('rescues.active.route_unavailable_message')
        );
      } finally {
        setLoadingRoute(false);
      }
    },
    [userLocation, loadingRoute, TRANSPORT_MODES, t]
  );

  const handleSelectRescate = useCallback(
    async (rescate) => {
      setSelectedRescate(rescate);

      if (
        showMapView &&
        rescate?.ubicacion?.lat &&
        rescate?.ubicacion?.lng
      ) {
        await getRoute(rescate.ubicacion.lat, rescate.ubicacion.lng, selectedTransport);
      }
    },
    [getRoute, selectedTransport, showMapView]
  );

  const closeModal = () => {
    setSelectedRescate(null);
    setRouteCoordinates([]);
    setRouteInfo(null);
    setShowDirections(false);
  };

  const abrirWhatsApp = async (numero, rescate) => {
    try {
      const phone = String(numero).replace(/[^\d]/g, '');
      const mensaje = encodeURIComponent(
        t('rescues.active.whatsapp_message', {
          desc: rescate?.descripcion || t('rescues.active.default_case'),
        })
      );
      await Linking.openURL(`https://wa.me/${phone}?text=${mensaje}`);
    } catch {
      Alert.alert(t('common.error'), t('rescues.active.whatsapp_error'));
    }
  };

  const abrirCorreo = async (correo, rescate) => {
    try {
      const subject = encodeURIComponent(t('rescues.active.email_subject'));
      const body = encodeURIComponent(
        t('rescues.active.email_body', {
          desc: rescate?.descripcion || t('rescues.active.default_case'),
        })
      );
      await Linking.openURL(`mailto:${correo}?subject=${subject}&body=${body}`);
    } catch {
      Alert.alert(t('common.error'), t('rescues.active.email_error'));
    }
  };

  const abrirEnGoogleMaps = (rescate) => {
    if (!rescate?.ubicacion?.lat || !rescate?.ubicacion?.lng) {
      Alert.alert(t('common.error'), t('rescues.active.no_location'));
      return;
    }

    const { lat, lng } = rescate.ubicacion;

    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`
    ).catch(() => Alert.alert(t('common.error'), t('rescues.active.google_maps_error')));
  };

  const handleAceptarRescate = async (rescate) => {
    if (!rescate?.id) return;

    if (!userProfile?.id) {
      Alert.alert(
        t('rescues.active.login_required_title'),
        t('rescues.active.login_required_message')
      );
      return;
    }

    try {
      const nombreAyudante =
        userProfile?.nombre ||
        userProfile?.nombres ||
        userProfile?.email ||
        t('rescues.active.volunteer');

      await update(ref(db, `rescates/${rescate.id}`), {
        estado: 'en_proceso',
        ayudante: nombreAyudante,
        ayudanteId: userProfile?.id,
        fechaAsignacion: Date.now(),
        notificacionCreador: t('rescues.active.creator_notified', { name: nombreAyudante }),
        notificacionLeidaCreador: false,
        fechaNotificacionCreador: Date.now(),
      });

      closeModal();

      Alert.alert(
        t('rescues.active.accepted_title'),
        t('rescues.active.accepted_message'),
        [
          rescate?.contacto?.whatsapp
            ? {
                text: 'WhatsApp',
                onPress: () => abrirWhatsApp(rescate.contacto.whatsapp, rescate),
              }
            : null,
          rescate?.contacto?.email
            ? {
                text: t('rescues.active.email_button'),
                onPress: () => abrirCorreo(rescate.contacto.email, rescate),
              }
            : null,
          { text: 'Google Maps', onPress: () => abrirEnGoogleMaps(rescate) },
          { text: t('common.done'), style: 'cancel' },
        ].filter(Boolean)
      );
    } catch (error) {
      console.error('Error aceptando rescate:', error);
      Alert.alert(t('common.error'), t('rescues.active.accept_error'));
    }
  };

  const handleRechazarRescate = (rescateId) => {
    setRescatesActivos((prev) => prev.filter((item) => item.id !== rescateId));

    if (selectedRescate?.id === rescateId) {
      closeModal();
    }

    Alert.alert(t('rescues.active.reject_title'), t('rescues.active.reject_message'));
  };

  const renderTransportMode = (mode, config) => (
    <TransportBtn
      key={mode}
      selected={selectedTransport === mode}
      color={config.color}
      dark={isDark}
      disabled={loadingRoute || !selectedRescate}
      onPress={async () => {
        setSelectedTransport(mode);

        if (selectedRescate?.ubicacion?.lat && selectedRescate?.ubicacion?.lng) {
          await getRoute(selectedRescate.ubicacion.lat, selectedRescate.ubicacion.lng, mode);
        }
      }}
    >
      <Ionicons
        name={config.icon}
        size={15}
        color={selectedTransport === mode ? '#ffffff' : config.color}
      />
      <TransportText selected={selectedTransport === mode} dark={isDark}>
        {config.label}
      </TransportText>
    </TransportBtn>
  );

  const renderRescateCard = (rescate, index) => {
    const tieneUbicacion = rescate?.ubicacion?.lat && rescate?.ubicacion?.lng;
    const distancia = tieneUbicacion
      ? calcularDistancia(
          userLocation.latitude,
          userLocation.longitude,
          rescate.ubicacion.lat,
          rescate.ubicacion.lng
        ).toFixed(1)
      : null;

    return (
      <RescateCard key={rescate.id} onPress={() => handleSelectRescate(rescate)} dark={isDark}>
        <CardHeader>
          <AnimalAvatar small dark={isDark}>
            <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
          </AnimalAvatar>

          <CardTitle dark={isDark}>{t('rescues.active.card_title', { index: index + 1 })}</CardTitle>

          <StatusChip estado="pendiente" small>
            <StatusText small>SOS</StatusText>
          </StatusChip>
        </CardHeader>

        <CardDescription dark={isDark}>
          {rescate.descripcion?.length > 80
            ? `${rescate.descripcion.substring(0, 80)}...`
            : rescate.descripcion}
        </CardDescription>

        <InfoRow>
          <InfoIcon>🕒</InfoIcon>
          <InfoText dark={isDark}>{getTimeAgo(rescate.fechaOriginal)}</InfoText>
        </InfoRow>

        <InfoRow>
          <InfoIcon>👤</InfoIcon>
          <InfoText dark={isDark}>{rescate.creador || t('rescues.active.anonymous_user')}</InfoText>
        </InfoRow>

        <InfoRow>
          <InfoIcon>📞</InfoIcon>
          <InfoText dark={isDark}>{obtenerTextoContacto(rescate)}</InfoText>
        </InfoRow>

        <CardFooter dark={isDark}>
          <TimeText dark={isDark}>{getTimeAgo(rescate.fechaOriginal)}</TimeText>
          {distancia ? (
            <DistanceText>
              📍 {distancia} km
            </DistanceText>
          ) : null}
        </CardFooter>

        <ActionButtons style={{ marginTop: 10 }}>
          <HelpButton
            style={{ backgroundColor: colors.primary }}
            onPress={() => handleAceptarRescate(rescate)}
          >
            <ButtonText primary>{t('rescues.active.help_now')}</ButtonText>
          </HelpButton>

          <CancelButton dark={isDark} onPress={() => handleRechazarRescate(rescate.id)}>
            <ButtonText dark={isDark}>{t('rescues.active.cant_help')}</ButtonText>
          </CancelButton>
        </ActionButtons>
      </RescateCard>
    );
  };

  const listaRescates = rescatesActivos;

  if (loading) {
    return (
      <Container dark={isDark}>
        <LoadingContainer>
          <ActivityIndicator size="large" color="#3a9e97" />
          <LoadingText dark={isDark}>{t('rescues.active.loading')}</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  if (!showMapView) {
    return (
      <Container dark={isDark}>
        <RescatesList style={{ marginTop: 0 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3a9e97']} />
            }
          >
            {listaRescates.length > 0 ? (
              listaRescates.map((rescate, index) => renderRescateCard(rescate, index))
            ) : (
              <EmptyState>
                <EmptyIcon>🎉</EmptyIcon>
                <EmptyTitle dark={isDark}>{t('rescues.active.empty_title')}</EmptyTitle>
                <EmptySubtitle dark={isDark}>{t('rescues.active.empty_subtitle_list')}</EmptySubtitle>
              </EmptyState>
            )}
          </ScrollView>
        </RescatesList>
      </Container>
    );
  }

  return (
    <Container dark={isDark}>
      <MapContainer dark={isDark}>
        <StyledMap
          ref={mapRef}
          initialRegion={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            latitudeDelta: 0.03,
            longitudeDelta: 0.03,
          }}
          showsUserLocation
          showsMyLocationButton
          mapType="standard"
          onPress={() => {
            if (selectedRescate) closeModal();
          }}
        >
          {listaRescates
            .filter((rescate) => rescate?.ubicacion?.lat && rescate?.ubicacion?.lng)
            .map((rescate) => (
              <Marker
                key={rescate.id}
                coordinate={{
                  latitude: rescate.ubicacion.lat,
                  longitude: rescate.ubicacion.lng,
                }}
                pinColor={selectedRescate?.id === rescate.id ? '#f59e0b' : '#ef4444'}
                onPress={() => handleSelectRescate(rescate)}
              />
            ))}

          {routeCoordinates.length > 0 && showDirections && (
            <Polyline
              coordinates={routeCoordinates}
              strokeWidth={5}
              strokeColor={TRANSPORT_MODES[selectedTransport]?.color || '#3b82f6'}
              lineDashPattern={TRANSPORT_MODES[selectedTransport]?.lineDashPattern || null}
            />
          )}
        </StyledMap>
      </MapContainer>

      <Modal
        visible={!!selectedRescate}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <ModalCenteredView>
          <ModalBackdrop onPress={closeModal} />

          {selectedRescate && (
            <FloatingCard dark={isDark}>
              <ModalHeader dark={isDark}>
                <HeaderCornerAvatar dark={isDark}>
                  <HeaderCornerEmoji>{getAnimalInitial(selectedRescate.descripcion)}</HeaderCornerEmoji>
                </HeaderCornerAvatar>

                <CloseModalButton dark={isDark} onPress={closeModal}>
                  <Ionicons
                    name="close"
                    size={18}
                    color={isDark ? '#cbd5e1' : colors.textSecondary}
                  />
                </CloseModalButton>

                <StatusChip estado="pendiente">
                  <StatusText>{t('rescues.active.needs_help')}</StatusText>
                </StatusChip>
              </ModalHeader>

              <ModalScrollArea
                showsVerticalScrollIndicator
                nestedScrollEnabled
                contentContainerStyle={{ paddingBottom: 22 }}
              >
                <ModalSection>
                  <ModalSectionTitle dark={isDark}>{t('rescues.active.publication')}</ModalSectionTitle>
                                    <DescriptionText dark={isDark}>
                    {selectedRescate.descripcion || t('rescues.active.no_description')}
                  </DescriptionText>
                </ModalSection>

                <Divider dark={isDark} />

                <ModalSection>
                  <ModalSectionTitle dark={isDark}>{t('rescues.active.details')}</ModalSectionTitle>

                  <InfoRow>
                    <InfoIcon>📍</InfoIcon>
                    <InfoText dark={isDark}>
                      {t('rescues.active.distance_text', {
                        distance: calcularDistancia(
                          userLocation.latitude,
                          userLocation.longitude,
                          selectedRescate.ubicacion.lat,
                          selectedRescate.ubicacion.lng
                        ).toFixed(1),
                      })}
                    </InfoText>
                  </InfoRow>

                  <InfoRow>
                    <InfoIcon>🕒</InfoIcon>
                    <InfoText dark={isDark}>{getTimeAgo(selectedRescate.fechaOriginal)}</InfoText>
                  </InfoRow>

                  <InfoRow>
                    <InfoIcon>👤</InfoIcon>
                    <InfoText dark={isDark}>
                      {selectedRescate.creador || t('rescues.active.anonymous_user')}
                    </InfoText>
                  </InfoRow>

                  <InfoRow>
                    <InfoIcon>📞</InfoIcon>
                    <InfoText dark={isDark}>{obtenerTextoContacto(selectedRescate)}</InfoText>
                  </InfoRow>
                </ModalSection>

                <Divider dark={isDark} />

                <ModalSection>
                  <ModalSectionTitle dark={isDark}>
                    {t('rescues.active.how_to_get_there')}
                  </ModalSectionTitle>

                  {routeInfo && (
                    <RouteInfoContainer dark={isDark}>
                      <RouteInfoText dark={isDark}>
                        📍 {routeInfo.distance} · ⏱️ {routeInfo.duration} ·{' '}
                        {TRANSPORT_MODES[selectedTransport]?.label}
                      </RouteInfoText>
                    </RouteInfoContainer>
                  )}

                  <TransportModes>
                    {Object.entries(TRANSPORT_MODES).map(([mode, config]) =>
                      renderTransportMode(mode, config)
                    )}
                  </TransportModes>
                </ModalSection>

                {loadingRoute && (
                  <LoadingRouteContainer>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <LoadingText dark={isDark} style={{ marginTop: 0, marginLeft: 8 }}>
                      {t('rescues.active.calculating_route')}
                    </LoadingText>
                  </LoadingRouteContainer>
                )}
              </ModalScrollArea>

              <ModalFooter dark={isDark}>
                {(selectedRescate?.contacto?.whatsapp || selectedRescate?.contacto?.email) && (
                  <ContactButtons>
                    {selectedRescate?.contacto?.whatsapp && (
                      <HelpButton
                        style={{ backgroundColor: '#25D366' }}
                        onPress={() =>
                          abrirWhatsApp(selectedRescate.contacto.whatsapp, selectedRescate)
                        }
                      >
                        <ButtonText primary>WhatsApp</ButtonText>
                      </HelpButton>
                    )}

                    {selectedRescate?.contacto?.email && (
                      <HelpButton
                        style={{ backgroundColor: '#3b82f6' }}
                        onPress={() => abrirCorreo(selectedRescate.contacto.email, selectedRescate)}
                      >
                        <ButtonText primary>{t('rescues.active.email_button')}</ButtonText>
                      </HelpButton>
                    )}
                  </ContactButtons>
                )}

                <ActionButtons>
                  <HelpButton
                    style={{ backgroundColor: colors.primary }}
                    onPress={() => handleAceptarRescate(selectedRescate)}
                  >
                    <ButtonText primary>{t('rescues.active.help_now')}</ButtonText>
                  </HelpButton>

                  <CancelButton
                    dark={isDark}
                    onPress={() => handleRechazarRescate(selectedRescate.id)}
                  >
                    <ButtonText dark={isDark}>{t('rescues.active.cant_help')}</ButtonText>
                  </CancelButton>
                </ActionButtons>
              </ModalFooter>
            </FloatingCard>
          )}
        </ModalCenteredView>
      </Modal>

      <BottomSheet dark={isDark}>
        <SheetTitle dark={isDark}>
          {t('rescues.active.sheet_title', { count: listaRescates.length })}
        </SheetTitle>
      </BottomSheet>
    </Container>
  );
};

export default RescatesActivosTab;
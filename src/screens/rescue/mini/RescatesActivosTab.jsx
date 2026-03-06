import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ScrollView,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Linking,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ref, onValue, update } from 'firebase/database';
import { db } from '../../../config/firebaseConfig';
import { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import axios from 'axios';

import {
  Container,
  MapContainer,
  StyledMap,
  ModalOverlay,
  FloatingCard,
  ModalHeader,
  ModalScrollArea,
  ModalFooter,
  CloseModalButton,
  AnimalAvatar,
  AnimalInitial,
  CardContent,
  AnimalName,
  StatusChip,
  StatusText,
  DescriptionText,
  InfoRow,
  InfoIcon,
  InfoText,
  InfoSection,
  ActionButtons,
  ContactButtons,
  HelpButton,
  CancelButton,
  ButtonText,
  BottomSheet,
  SheetHandle,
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
  NavigationControls,
  NavigationButton,
  colors,
} from '../../../styles/RescatesStyles';

/* ─── Constants ──────────────────────────────────────────────── */

const DEFAULT_LOCATION = { latitude: -17.3935, longitude: -66.1570 };

const TRANSPORT_MODES = {
  driving: {
    icon: 'car',
    label: 'Auto',
    color: '#3b82f6',
    osrmUrl: 'https://router.project-osrm.org/route/v1/driving',
    lineDashPattern: null,
  },
  walking: {
    icon: 'walk',
    label: 'Caminar',
    color: '#10b981',
    osrmUrl: 'https://router.project-osrm.org/route/v1/foot',
    lineDashPattern: [10, 10],
  },
  cycling: {
    icon: 'bicycle',
    label: 'Bici',
    color: '#f59e0b',
    osrmUrl: 'https://router.project-osrm.org/route/v1/bike',
    lineDashPattern: null,
  },
  motorcycle: {
    icon: 'flash',
    label: 'Moto',
    color: '#8b5cf6',
    osrmUrl: 'https://router.project-osrm.org/route/v1/driving',
    lineDashPattern: null,
  },
};

/* ─── Component ──────────────────────────────────────────────── */

const RescatesActivosTab = ({ userProfile, showMapView = true }) => {
  const [rescatesActivos,   setRescatesActivos]   = useState([]);
  const [loading,           setLoading]           = useState(true);
  const [refreshing,        setRefreshing]        = useState(false);
  const [userLocation,      setUserLocation]      = useState(DEFAULT_LOCATION);
  const [selectedRescate,   setSelectedRescate]   = useState(null);
  const [selectedTransport, setSelectedTransport] = useState('driving');
  const [routeCoordinates,  setRouteCoordinates]  = useState([]);
  const [routeInfo,         setRouteInfo]         = useState(null);
  const [showDirections,    setShowDirections]    = useState(false);
  const [loadingRoute,      setLoadingRoute]      = useState(false);

  const mapRef = useRef(null);

  /* ─── Location ─────────────────────────────────────────────── */
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') { setUserLocation(DEFAULT_LOCATION); return; }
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

  /* ─── Firebase listener ────────────────────────────────────── */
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
          .filter(([_, r]) => r?.estado === 'pendiente' && r?.activo !== false)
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

  const onRefresh = useCallback(() => { setRefreshing(true); }, []);

  /* ─── Helpers ──────────────────────────────────────────────── */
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

  const getTimeAgo = useCallback((fecha) => {
    if (!fecha) return 'Fecha no disponible';
    const then = new Date(fecha);
    if (Number.isNaN(then.getTime())) return 'Fecha no válida';
    const mins = Math.floor((Date.now() - then.getTime()) / 60000);
    if (mins < 1)    return 'Hace un momento';
    if (mins < 60)   return `Hace ${mins} min`;
    if (mins < 1440) return `Hace ${Math.floor(mins / 60)} h`;
    const days = Math.floor(mins / 1440);
    if (days === 1) return 'Hace 1 día';
    if (days < 7)   return `Hace ${days} días`;
    return `Hace ${Math.floor(days / 7)} semanas`;
  }, []);

  const getAnimalInitial = useCallback((descripcion = '') => {
    const d = descripcion.toLowerCase();
    if (d.includes('perro') || d.includes('cachorro')) return '🐕';
    if (d.includes('gato')  || d.includes('gatito'))   return '🐱';
    if (d.includes('ave')   || d.includes('pájaro'))   return '🐦';
    return '🐾';
  }, []);

  const obtenerTextoContacto = useCallback((rescate) => {
    const w = rescate?.contacto?.whatsapp;
    const e = rescate?.contacto?.email;
    if (w && e) return 'WhatsApp y correo disponibles';
    if (w)      return 'WhatsApp disponible';
    if (e)      return 'Correo disponible';
    return 'Sin contacto directo publicado';
  }, []);

  /* ─── Route ────────────────────────────────────────────────── */
  const getRoute = useCallback(
    async (destLat, destLng, transportMode = 'driving') => {
      if (!userLocation || loadingRoute) return;
      try {
        setLoadingRoute(true);
        const mode = TRANSPORT_MODES[transportMode];
        const url  = `${mode.osrmUrl}/${userLocation.longitude},${userLocation.latitude};${destLng},${destLat}`;
        const response = await axios.get(url, {
          params: { overview: 'full', geometries: 'geojson' },
          timeout: 15000,
        });
        const route = response?.data?.routes?.[0];
        if (!route?.geometry?.coordinates?.length) throw new Error('No se encontró una ruta');
        const coordinates = route.geometry.coordinates.map(coord => ({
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
            { edgePadding: { top: 120, right: 70, bottom: 420, left: 70 }, animated: true }
          );
        }, 500);
      } catch (error) {
        console.error('Error obteniendo ruta:', error);
        Alert.alert('Ruta no disponible', 'No se pudo calcular la ruta en este momento.');
      } finally {
        setLoadingRoute(false);
      }
    },
    [userLocation, loadingRoute]
  );

  /* ─── Handlers ─────────────────────────────────────────────── */
  const handleSelectRescate = useCallback(
    async (rescate) => {
      setSelectedRescate(rescate);
      if (showMapView && rescate?.ubicacion?.lat && rescate?.ubicacion?.lng) {
        await getRoute(rescate.ubicacion.lat, rescate.ubicacion.lng, selectedTransport);
      }
    },
    [getRoute, selectedTransport, showMapView]
  );

  const closeModal = () => { setSelectedRescate(null); };
  const clearRoute = () => { setRouteCoordinates([]); setRouteInfo(null); setShowDirections(false); };

  const abrirWhatsApp = async (numero, rescate) => {
    try {
      const phone   = String(numero).replace(/[^\d]/g, '');
      const mensaje = encodeURIComponent(
        `Hola, vi tu publicación de rescate en ANIMA.\n\nCaso: ${rescate?.descripcion || 'Rescate animal'}\n\nQuiero comunicarme para ayudar.`
      );
      await Linking.openURL(`https://wa.me/${phone}?text=${mensaje}`);
    } catch {
      Alert.alert('No se pudo abrir WhatsApp');
    }
  };

  const abrirCorreo = async (correo, rescate) => {
    try {
      const subject = encodeURIComponent('Ayuda para rescate en ANIMA');
      const body    = encodeURIComponent(
        `Hola,\n\nVi tu publicación de rescate y quiero ayudar.\n\nCaso: ${rescate?.descripcion || 'Rescate animal'}`
      );
      await Linking.openURL(`mailto:${correo}?subject=${subject}&body=${body}`);
    } catch {
      Alert.alert('No se pudo abrir el correo');
    }
  };

  const abrirEnGoogleMaps = (rescate) => {
    if (!rescate?.ubicacion?.lat || !rescate?.ubicacion?.lng) {
      Alert.alert('No hay ubicación disponible');
      return;
    }
    const { lat, lng } = rescate.ubicacion;
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`)
      .catch(() => Alert.alert('No se pudo abrir Google Maps'));
  };

  const handleAceptarRescate = async (rescate) => {
    if (!rescate?.id) return;
    if (!userProfile?.id) {
      Alert.alert('Necesitas iniciar sesión', 'Para aceptar un rescate debes iniciar sesión.');
      return;
    }
    try {
      const nombreAyudante = userProfile?.nombre || userProfile?.nombres || userProfile?.email || 'Voluntario';
      await update(ref(db, `rescates/${rescate.id}`), {
        estado: 'en_proceso',
        ayudante: nombreAyudante,
        ayudanteId: userProfile?.id,
        fechaAsignacion: Date.now(),
        notificacionCreador: `Tu rescate fue aceptado por ${nombreAyudante}.`,
        notificacionLeidaCreador: false,
        fechaNotificacionCreador: Date.now(),
      });
      closeModal();
      Alert.alert(
        'Rescate aceptado',
        'Gracias por ayudar 💙\n\nLa persona que publicó el rescate ya podrá ver que alguien lo aceptó.',
        [
          rescate?.contacto?.whatsapp ? { text: 'WhatsApp', onPress: () => abrirWhatsApp(rescate.contacto.whatsapp, rescate) } : null,
          rescate?.contacto?.email    ? { text: 'Correo',   onPress: () => abrirCorreo(rescate.contacto.email, rescate) }       : null,
          { text: 'Google Maps', onPress: () => abrirEnGoogleMaps(rescate) },
          { text: 'Listo', style: 'cancel' },
        ].filter(Boolean)
      );
    } catch (error) {
      console.error('Error aceptando rescate:', error);
      Alert.alert('Error', 'No se pudo aceptar el rescate.');
    }
  };

  const handleRechazarRescate = (rescateId) => {
    setRescatesActivos(prev => prev.filter(item => item.id !== rescateId));
    if (selectedRescate?.id === rescateId) closeModal();
    Alert.alert('Entendido', 'Ese rescate ya no aparecerá en tu lista por ahora.');
  };

  /* ─── Transport buttons ────────────────────────────────────── */
  const renderTransportMode = (mode, config) => (
    <TransportBtn
      key={mode}
      selected={selectedTransport === mode}
      color={config.color}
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
      <TransportText selected={selectedTransport === mode}>{config.label}</TransportText>
    </TransportBtn>
  );

  /* ─── Rescue card (reusable) ───────────────────────────────── */
  const renderRescateCard = (rescate, index) => (
    <RescateCard key={rescate.id} onPress={() => handleSelectRescate(rescate)}>
      <CardHeader>
        <AnimalAvatar small>
          <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
        </AnimalAvatar>
        <CardTitle>Rescate #{index + 1}</CardTitle>
        <StatusChip estado="pendiente" small>
          <StatusText small>SOS</StatusText>
        </StatusChip>
      </CardHeader>

      <CardDescription>
        {rescate.descripcion?.length > 80
          ? `${rescate.descripcion.substring(0, 80)}...`
          : rescate.descripcion}
      </CardDescription>

      <InfoRow>
        <InfoIcon>🕒</InfoIcon>
        <InfoText>{getTimeAgo(rescate.fechaOriginal)}</InfoText>
      </InfoRow>
      <InfoRow>
        <InfoIcon>👤</InfoIcon>
        <InfoText>{rescate.creador || 'Usuario anónimo'}</InfoText>
      </InfoRow>
      <InfoRow>
        <InfoIcon>📞</InfoIcon>
        <InfoText>{obtenerTextoContacto(rescate)}</InfoText>
      </InfoRow>

      <CardFooter>
        <TimeText>{getTimeAgo(rescate.fechaOriginal)}</TimeText>
        <DistanceText>
          📍 {calcularDistancia(
            userLocation.latitude,
            userLocation.longitude,
            rescate.ubicacion.lat,
            rescate.ubicacion.lng
          ).toFixed(1)} km
        </DistanceText>
      </CardFooter>

      <ActionButtons style={{ marginTop: 10 }}>
        <HelpButton onPress={() => handleAceptarRescate(rescate)}>
          <ButtonText primary>Ayudar ahora</ButtonText>
        </HelpButton>
        <CancelButton onPress={() => handleRechazarRescate(rescate.id)}>
          <ButtonText>No puedo</ButtonText>
        </CancelButton>
      </ActionButtons>
    </RescateCard>
  );

  const listaRescates = useMemo(() => rescatesActivos, [rescatesActivos]);

  /* ─── Loading ──────────────────────────────────────────────── */
  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <ActivityIndicator size="large" color="#3a9e97" />
          <LoadingText>Cargando rescates activos...</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  /* ─── List view ────────────────────────────────────────────── */
  if (!showMapView) {
    return (
      <Container>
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
                <EmptyTitle>No hay rescates pendientes</EmptyTitle>
                <EmptySubtitle>Por ahora no hay reportes activos. Buena señal para los animalitos.</EmptySubtitle>
              </EmptyState>
            )}
          </ScrollView>
        </RescatesList>
      </Container>
    );
  }

  /* ─── Map view ─────────────────────────────────────────────── */
  return (
    <Container>
      <MapContainer>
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
          onPress={() => { if (selectedRescate) closeModal(); }}
        >
          {listaRescates.map(rescate => (
            <Marker
              key={rescate.id}
              coordinate={{ latitude: rescate.ubicacion.lat, longitude: rescate.ubicacion.lng }}
              pinColor={selectedRescate?.id === rescate.id ? '#f59e0b' : '#ef4444'}
              onPress={() => handleSelectRescate(rescate)}
              // Sin title ni description para evitar el tooltip nativo del mapa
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

      {/* ─── Modal ─────────────────────────────────────────────── */}
      {selectedRescate && (
        <ModalOverlay onPress={closeModal}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <FloatingCard>

              {/* ── Header fijo: avatar + nombre + chip ── */}
              <ModalHeader>
                <CloseModalButton onPress={closeModal}>
                  <Ionicons name="close" size={17} color={colors.textSecondary} />
                </CloseModalButton>

                <AnimalAvatar>
                  <AnimalInitial>{getAnimalInitial(selectedRescate.descripcion)}</AnimalInitial>
                </AnimalAvatar>

                <AnimalName numberOfLines={2}>
                  {selectedRescate.descripcion?.split(' ').slice(0, 6).join(' ')}
                </AnimalName>

                <StatusChip estado="pendiente">
                  <StatusText>Necesita ayuda</StatusText>
                </StatusChip>
              </ModalHeader>

              {/* ── Zona scrollable: descripción + datos + ruta ── */}
              <ModalScrollArea>
                <InfoSection>
                  {/* Descripción completa */}
                  <DescriptionText>{selectedRescate.descripcion}</DescriptionText>

                  <View style={{ height: 12 }} />

                  <InfoRow>
                    <InfoIcon>📍</InfoIcon>
                    <InfoText>
                      {calcularDistancia(
                        userLocation.latitude,
                        userLocation.longitude,
                        selectedRescate.ubicacion.lat,
                        selectedRescate.ubicacion.lng
                      ).toFixed(1)} km de distancia
                    </InfoText>
                  </InfoRow>
                  <InfoRow>
                    <InfoIcon>🕒</InfoIcon>
                    <InfoText>{getTimeAgo(selectedRescate.fechaOriginal)}</InfoText>
                  </InfoRow>
                  <InfoRow>
                    <InfoIcon>👤</InfoIcon>
                    <InfoText>{selectedRescate.creador || 'Usuario anónimo'}</InfoText>
                  </InfoRow>
                  <InfoRow>
                    <InfoIcon>📞</InfoIcon>
                    <InfoText>{obtenerTextoContacto(selectedRescate)}</InfoText>
                  </InfoRow>

                  {/* Info de ruta */}
                  {routeInfo && (
                    <RouteInfoContainer>
                      <RouteInfoText>
                        📍 {routeInfo.distance} · ⏱️ {routeInfo.duration} · {TRANSPORT_MODES[selectedTransport]?.label}
                      </RouteInfoText>
                    </RouteInfoContainer>
                  )}

                  {/* Modos de transporte */}
                  <TransportModes>
                    {Object.entries(TRANSPORT_MODES).map(([mode, config]) =>
                      renderTransportMode(mode, config)
                    )}
                  </TransportModes>

                  {/* Cargando ruta */}
                  {loadingRoute && (
                    <LoadingRouteContainer>
                      <ActivityIndicator size="small" color={colors.primary} />
                      <LoadingText style={{ marginTop: 0, marginLeft: 8 }}>
                        Calculando ruta...
                      </LoadingText>
                    </LoadingRouteContainer>
                  )}

                  <View style={{ height: 8 }} />
                </InfoSection>
              </ModalScrollArea>

              {/* ── Footer fijo: botones de contacto + acción ── */}
              <ModalFooter>
                {/* Botones de contacto opcionales */}
                {(selectedRescate?.contacto?.whatsapp || selectedRescate?.contacto?.email) && (
                  <ContactButtons>
                    {selectedRescate?.contacto?.whatsapp && (
                      <HelpButton
                        style={{ backgroundColor: '#25D366' }}
                        onPress={() => abrirWhatsApp(selectedRescate.contacto.whatsapp, selectedRescate)}
                      >
                        <ButtonText primary>WhatsApp</ButtonText>
                      </HelpButton>
                    )}
                    {selectedRescate?.contacto?.email && (
                      <HelpButton
                        style={{ backgroundColor: '#3b82f6' }}
                        onPress={() => abrirCorreo(selectedRescate.contacto.email, selectedRescate)}
                      >
                        <ButtonText primary>Correo</ButtonText>
                      </HelpButton>
                    )}
                  </ContactButtons>
                )}

                {/* Botones principales */}
                <ActionButtons>
                  <HelpButton onPress={() => handleAceptarRescate(selectedRescate)}>
                    <ButtonText primary>Ayudar ahora</ButtonText>
                  </HelpButton>
                  <CancelButton onPress={() => handleRechazarRescate(selectedRescate.id)}>
                    <ButtonText>No puedo</ButtonText>
                  </CancelButton>
                </ActionButtons>
              </ModalFooter>

            </FloatingCard>
          </TouchableWithoutFeedback>
        </ModalOverlay>
      )}

      {/* ─── Bottom sheet ───────────────────────────────────────── */}
      <BottomSheet>
        <SheetHandle />
        <NavigationControls>
          <SheetTitle>Rescates activos ({listaRescates.length})</SheetTitle>
          {showDirections && (
            <NavigationButton onPress={clearRoute}>
              <Ionicons name="close" size={18} color={colors.error} />
            </NavigationButton>
          )}
        </NavigationControls>

        <RescatesList>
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
                <EmptyTitle>No hay rescates pendientes</EmptyTitle>
                <EmptySubtitle>Todos los animalitos están seguros por ahora.</EmptySubtitle>
              </EmptyState>
            )}
          </ScrollView>
        </RescatesList>
      </BottomSheet>
    </Container>
  );
};

export default RescatesActivosTab;
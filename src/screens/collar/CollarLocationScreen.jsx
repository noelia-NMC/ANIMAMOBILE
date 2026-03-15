// Mobile/src/screens/CollarLocationScreen.js
// Mapa al medio + info corta y útil (amigable para el dueño)
// Mantiene: estado GPS, zona/distancia, mapa, acciones, coords (pero sin repetir).

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, ActivityIndicator, RefreshControl, ScrollView, Alert, Linking } from 'react-native';
import { ref, onValue } from 'firebase/database';
import MapView, { Marker, Circle } from 'react-native-maps';
import { useTranslation } from 'react-i18next';
import { db } from '../../config/firebaseConfig';
import { useSettings } from '../../context/SettingsContext';

import {
  Container, MapContainer, StatusCard, StatusTitle, StatusDescription, StatusIcon,
  MetricCard, MetricTitle, MetricValue, MetricUnit, MetricsGrid,
  ActionButton, ActionButtonText, ActionButtonsContainer,
  SectionTitle, InfoSection
} from '../../styles/CollarStyles';

const FALLBACK = { lat: -17.381592, lng: -66.165220 }; // referencia "casa" por ahora fija

const CollarLocationScreen = () => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';

  const palette = {
    background: isDark ? '#0f172a' : '#f8f9fa',
    textPrimary: isDark ? '#f1f5f9' : '#212529',
    textSecondary: isDark ? '#94a3b8' : '#6c757d',
    error: isDark ? '#f87171' : '#dc3545',
    primary: '#42a8a1',
  };

  const [ubicacionData, setUbicacionData] = useState({
    latitud: FALLBACK.lat,
    longitud: FALLBACK.lng,
    estado: t('collarLocation.status.searching_gps'),
    ultima_actualizacion: null
  });

  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // -------------------------
  // Helpers
  // -------------------------
  const esCoordenadaValida = (lat, lng) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    if (lat === 0 && lng === 0) return false;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
    return true;
  };

  const calcularDistanciaKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const formatearDistancia = (km) => {
    if (!Number.isFinite(km)) return '—';
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(2)} km`;
  };

  const getZonaStatus = (distKm) => {
    if (!Number.isFinite(distKm)) return { texto: t('collarLocation.zone.location_not_available'), color: '#6c757d', emoji: '📍' };
    if (distKm < 0.05) return { texto: t('collarLocation.zone.at_home'), color: '#28a745', emoji: '🏠' };
    if (distKm < 0.2) return { texto: t('collarLocation.zone.near_home'), color: '#17a2b8', emoji: '🚶‍♂️' };
    if (distKm < 0.5) return { texto: t('collarLocation.zone.in_neighborhood'), color: '#ffc107', emoji: '🏘️' };
    if (distKm < 2) return { texto: t('collarLocation.zone.in_city'), color: '#fd7e14', emoji: '🏙️' };
    return { texto: t('collarLocation.zone.far_from_home'), color: '#dc3545', emoji: '⚠️' };
  };

  // -------------------------
  // Firebase
  // -------------------------
  const cargarUbicacion = () => {
    try {
      const collarRef = ref(db, 'AnimTech/device01/posicion');

      const unsubscribe = onValue(
        collarRef,
        (snapshot) => {
          const data = snapshot.val();

          const lat = Number(data?.latitud);
          const lng = Number(data?.longitud);

          const valida = esCoordenadaValida(lat, lng);

          setUbicacionData({
            latitud: valida ? lat : FALLBACK.lat,
            longitud: valida ? lng : FALLBACK.lng,
            estado: valida ? t('collar.location.gps_active') : t('collar.location.no_gps_signal'),
            ultima_actualizacion: new Date().toLocaleString(i18n.language === 'en' ? 'en-US' : 'es-BO', { hour12: false })
          });

          setCargando(false);
          setRefreshing(false);
          setError(null);
        },
        (err) => {
          console.error('Error cargando ubicación:', err);
          setError(t('collarLocation.errors.load_location'));
          setCargando(false);
          setRefreshing(false);
        }
      );

      return unsubscribe;
    } catch (err) {
      console.error('Error conectando:', err);
      setError(t('collarLocation.errors.connection'));
      setCargando(false);
      setRefreshing(false);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = cargarUbicacion();
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    cargarUbicacion();
    setTimeout(() => setRefreshing(false), 900);
  }, []);

  // -------------------------
  // Derivados
  // -------------------------
  const gpsActivo = ubicacionData.estado === t('collar.location.gps_active');

  const distanciaDesdeCasaKm = useMemo(() => {
    return calcularDistanciaKm(FALLBACK.lat, FALLBACK.lng, ubicacionData.latitud, ubicacionData.longitud);
  }, [ubicacionData.latitud, ubicacionData.longitud]);

  const zonaActual = useMemo(() => {
    return getZonaStatus(distanciaDesdeCasaKm);
  }, [distanciaDesdeCasaKm]);

  const tipRapido = gpsActivo
    ? t('collarLocation.tips.active')
    : t('collarLocation.tips.inactive');

  const abrirEnGoogleMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${ubicacionData.latitud},${ubicacionData.longitud}`;
    Linking.openURL(url).catch(() => Alert.alert(t('common.error'), t('collarLocation.errors.open_google_maps')));
  };

  const verCoordenadas = () => {
    Alert.alert(
      t('collarLocation.alerts.gps_coordinates_title'),
      `${t('collarLocation.labels.latitude')}: ${ubicacionData.latitud.toFixed(6)}\n${t('collarLocation.labels.longitude')}: ${ubicacionData.longitud.toFixed(6)}`,
      [{ text: t('common.close'), style: 'cancel' }]
    );
  };

  // -------------------------
  // Loading / Error
  // -------------------------
  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.background }}>
        <ActivityIndicator size="large" color={palette.primary} />
        <Text style={{ marginTop: 15, fontSize: 16, color: palette.textSecondary, fontWeight: '500' }}>
          {t('collarLocation.loading.getting_gps_location')}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.background, padding: 20 }}>
        <Text style={{ fontSize: 18, color: palette.error, marginBottom: 10, fontWeight: '600' }}>{t('common.error')}</Text>
        <Text style={{ fontSize: 14, color: palette.textSecondary, textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[palette.primary]} tintColor={palette.primary} />}
      showsVerticalScrollIndicator={false}
    >
      <Container isDark={isDark}>
        <StatusCard isDark={isDark} statusColor={gpsActivo ? '#28a745' : '#dc3545'}>
          <StatusIcon>📡</StatusIcon>
          <View style={{ flex: 1 }}>
            <StatusTitle isDark={isDark}>{t('collarLocation.sections.gps_status')}</StatusTitle>
            <StatusDescription isDark={isDark}>
              {gpsActivo ? `${t('collar.location.active')} • ${zonaActual.texto}` : t('collar.location.no_signal_short')}
            </StatusDescription>
            <Text style={{ fontSize: 11, color: palette.textSecondary, marginTop: 4 }}>
              {t('collarLocation.labels.updated')}: {ubicacionData.ultima_actualizacion || '—'}
            </Text>
            <Text style={{ fontSize: 11, color: palette.textSecondary, marginTop: 6 }}>
              {tipRapido}
            </Text>
          </View>
        </StatusCard>

        <StatusCard isDark={isDark} statusColor={zonaActual.color}>
          <StatusIcon>{zonaActual.emoji}</StatusIcon>
          <View style={{ flex: 1 }}>
            <StatusTitle isDark={isDark}>{t('collarLocation.sections.estimated_location')}</StatusTitle>
            <StatusDescription isDark={isDark}>
              {zonaActual.texto} • {formatearDistancia(distanciaDesdeCasaKm)} {t('collarLocation.labels.from_home')}
            </StatusDescription>
          </View>
        </StatusCard>

        <MapContainer isDark={isDark} style={{ height: 350, marginBottom: 14 }}>
          <MapView
            style={{ flex: 1 }}
            region={{
              latitude: ubicacionData.latitud,
              longitude: ubicacionData.longitud,
              latitudeDelta: 0.008,
              longitudeDelta: 0.008,
            }}
            mapType="standard"
            showsUserLocation={false}
            showsMyLocationButton={false}
            showsCompass
            showsScale
          >
            <Marker
              coordinate={{ latitude: ubicacionData.latitud, longitude: ubicacionData.longitud }}
              title={t('collarLocation.map.pet_title')}
              description={gpsActivo ? zonaActual.texto : t('collar.location.no_gps_signal')}
              pinColor="#42a8a1"
            />

            <Circle
              center={{ latitude: ubicacionData.latitud, longitude: ubicacionData.longitud }}
              radius={20}
              fillColor="rgba(66, 168, 161, 0.25)"
              strokeColor="rgba(66, 168, 161, 0.8)"
              strokeWidth={2}
            />

            <Marker
              coordinate={{ latitude: FALLBACK.lat, longitude: FALLBACK.lng }}
              title={t('collarLocation.map.home_title')}
              description={t('collarLocation.map.reference_point')}
              pinColor="#fd7e14"
            />
          </MapView>
        </MapContainer>

        <ActionButtonsContainer>
          <ActionButton isDark={isDark} onPress={abrirEnGoogleMaps}>
            <StatusIcon style={{ fontSize: 18 }}>🗺️</StatusIcon>
            <ActionButtonText>{t('collarLocation.actions.google_maps')}</ActionButtonText>
          </ActionButton>

          <ActionButton isDark={isDark} onPress={verCoordenadas}>
            <StatusIcon style={{ fontSize: 18 }}>📋</StatusIcon>
            <ActionButtonText>{t('collarLocation.actions.coordinates')}</ActionButtonText>
          </ActionButton>
        </ActionButtonsContainer>

        <InfoSection isDark={isDark}>
          <SectionTitle isDark={isDark}>{t('collarLocation.sections.data')}</SectionTitle>

          <MetricsGrid>
            <MetricCard isDark={isDark}>
              <MetricTitle isDark={isDark}>{t('collarLocation.metrics.distance_from_home')}</MetricTitle>
              <MetricValue color={zonaActual.color}>
                {formatearDistancia(distanciaDesdeCasaKm)}
                <MetricUnit isDark={isDark} />
              </MetricValue>
              <Text style={{ fontSize: 11, color: palette.textSecondary, marginTop: 4 }}>
                {t('collarLocation.metrics.distance_help')}
              </Text>
            </MetricCard>

            <MetricCard isDark={isDark}>
              <MetricTitle isDark={isDark}>{t('collarLocation.metrics.reference_home')}</MetricTitle>
              <MetricValue color={palette.textSecondary}>
                {t('collarLocation.metrics.active')}
                <MetricUnit isDark={isDark} />
              </MetricValue>
              <Text style={{ fontSize: 11, color: palette.textSecondary, marginTop: 4 }}>
                {t('collarLocation.metrics.can_be_configured_later')}
              </Text>
            </MetricCard>
          </MetricsGrid>

          <Text style={{ marginTop: 10, fontSize: 11, color: palette.textSecondary, lineHeight: 16 }}>
            {t('collarLocation.sections.final_tip')}
          </Text>
        </InfoSection>
      </Container>
    </ScrollView>
  );
};

export default CollarLocationScreen;
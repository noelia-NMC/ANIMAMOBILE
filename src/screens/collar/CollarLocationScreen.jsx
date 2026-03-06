// Mobile/src/screens/CollarLocationScreen.js
// Mapa al medio + info corta y útil (amigable para el dueño)
// Mantiene: estado GPS, zona/distancia, mapa, acciones, coords (pero sin repetir).

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, ActivityIndicator, RefreshControl, ScrollView, Alert, Linking } from 'react-native';
import { ref, onValue } from 'firebase/database';
import MapView, { Marker, Circle } from 'react-native-maps';
import { db } from '../../config/firebaseConfig';

import {
  Container, MapContainer, StatusCard, StatusTitle, StatusDescription, StatusIcon,
  MetricCard, MetricTitle, MetricValue, MetricUnit, MetricsGrid,
  ActionButton, ActionButtonText, ActionButtonsContainer,
  SectionTitle, InfoSection, CoordinateCard, CoordinateValue, CoordinateLabel
} from '../../styles/CollarStyles';

const FALLBACK = { lat: -17.381592, lng: -66.165220 }; // referencia "casa" por ahora fija

const CollarLocationScreen = () => {
  const [ubicacionData, setUbicacionData] = useState({
    latitud: FALLBACK.lat,
    longitud: FALLBACK.lng,
    estado: 'Buscando GPS...',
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
    if (!Number.isFinite(distKm)) return { texto: 'Ubicación no disponible', color: '#6c757d', emoji: '📍' };
    if (distKm < 0.05) return { texto: 'En casa', color: '#28a745', emoji: '🏠' };
    if (distKm < 0.2) return { texto: 'Cerca de casa', color: '#17a2b8', emoji: '🚶‍♂️' };
    if (distKm < 0.5) return { texto: 'En el vecindario', color: '#ffc107', emoji: '🏘️' };
    if (distKm < 2) return { texto: 'En la ciudad', color: '#fd7e14', emoji: '🏙️' };
    return { texto: 'Lejos de casa', color: '#dc3545', emoji: '⚠️' };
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
            estado: valida ? 'GPS activo' : 'Sin señal GPS',
            ultima_actualizacion: new Date().toLocaleString('es-BO', { hour12: false })
          });

          setCargando(false);
          setRefreshing(false);
          setError(null);
        },
        (err) => {
          console.error('Error cargando ubicación:', err);
          setError('No se pudo cargar la ubicación.');
          setCargando(false);
          setRefreshing(false);
        }
      );

      return unsubscribe;
    } catch (err) {
      console.error('Error conectando:', err);
      setError('Error de conexión.');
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
  const gpsActivo = ubicacionData.estado === 'GPS activo';

  const distanciaDesdeCasaKm = useMemo(() => {
    return calcularDistanciaKm(FALLBACK.lat, FALLBACK.lng, ubicacionData.latitud, ubicacionData.longitud);
  }, [ubicacionData.latitud, ubicacionData.longitud]);

  const zonaActual = useMemo(() => {
    return getZonaStatus(distanciaDesdeCasaKm);
  }, [distanciaDesdeCasaKm]);

  const tipRapido = gpsActivo
    ? 'Tip: si ves un salto raro, actualiza y mira si se repite.'
    : 'Tip: llévalo a un lugar abierto (sin techo) y vuelve a intentar.';

  const abrirEnGoogleMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${ubicacionData.latitud},${ubicacionData.longitud}`;
    Linking.openURL(url).catch(() => Alert.alert('Error', 'No se pudo abrir Google Maps'));
  };

  const verCoordenadas = () => {
    Alert.alert(
      'Coordenadas GPS',
      `Latitud: ${ubicacionData.latitud.toFixed(6)}\nLongitud: ${ubicacionData.longitud.toFixed(6)}`,
      [{ text: 'Cerrar', style: 'cancel' }]
    );
  };

  // -------------------------
  // Loading / Error
  // -------------------------
  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
        <ActivityIndicator size="large" color="#42a8a1" />
        <Text style={{ marginTop: 15, fontSize: 16, color: '#6c757d', fontWeight: '500' }}>
          Obteniendo ubicación GPS...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa', padding: 20 }}>
        <Text style={{ fontSize: 18, color: '#dc3545', marginBottom: 10, fontWeight: '600' }}>Error</Text>
        <Text style={{ fontSize: 14, color: '#6c757d', textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f8f9fa' }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <Container>
        {/* ESTADO + ZONA (arriba, claro) */}
        <StatusCard statusColor={gpsActivo ? '#28a745' : '#dc3545'}>
          <StatusIcon>📡</StatusIcon>
          <View style={{ flex: 1 }}>
            <StatusTitle>Estado GPS</StatusTitle>
            <StatusDescription>
              {gpsActivo ? `Activo • ${zonaActual.texto}` : 'Sin señal'}
            </StatusDescription>
            <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>
              Actualizado: {ubicacionData.ultima_actualizacion || '—'}
            </Text>
            <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 6 }}>
              {tipRapido}
            </Text>
          </View>
        </StatusCard>

        <StatusCard statusColor={zonaActual.color}>
          <StatusIcon>{zonaActual.emoji}</StatusIcon>
          <View style={{ flex: 1 }}>
            <StatusTitle>Ubicación estimada</StatusTitle>
            <StatusDescription>
              {zonaActual.texto} • {formatearDistancia(distanciaDesdeCasaKm)} desde casa
            </StatusDescription>
          </View>
        </StatusCard>

        <MapContainer style={{ height: 350, marginBottom: 14 }}>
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
              title="🐕 Mascota"
              description={gpsActivo ? zonaActual.texto : 'Sin señal GPS'}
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
              title="🏠 Casa"
              description="Punto de referencia"
              pinColor="#fd7e14"
            />
          </MapView>
        </MapContainer>

        {/* ACCIONES (justo debajo del mapa) */}
        <ActionButtonsContainer>
          <ActionButton onPress={abrirEnGoogleMaps}>
            <StatusIcon style={{ fontSize: 18 }}>🗺️</StatusIcon>
            <ActionButtonText>Google Maps</ActionButtonText>
          </ActionButton>

          <ActionButton onPress={verCoordenadas}>
            <StatusIcon style={{ fontSize: 18 }}>📋</StatusIcon>
            <ActionButtonText>Coordenadas</ActionButtonText>
          </ActionButton>
        </ActionButtonsContainer>

        {/* INFO IMPORTANTE (abajo, corto) */}
        <InfoSection>
          <SectionTitle>Datos </SectionTitle>

          {/* Distancia (no repetimos en 3 lugares, solo aquí en tarjeta) */}
          <MetricsGrid>
            <MetricCard>
              <MetricTitle>Distancia desde casa</MetricTitle>
              <MetricValue color={zonaActual.color}>
                {formatearDistancia(distanciaDesdeCasaKm)}
                <MetricUnit />
              </MetricValue>
              <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>
                Ayuda a saber si está cerca o lejos.
              </Text>
            </MetricCard>

            <MetricCard>
              <MetricTitle>Referencia (Casa)</MetricTitle>
              <MetricValue color="#6c757d">
                Activa
                <MetricUnit />
              </MetricValue>
              <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>
                Se podrá configurar después.
              </Text>
            </MetricCard>
          </MetricsGrid>

          {/* Coordenadas (para compartir con alguien) */}
          {/*<View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
            <CoordinateCard>
              <CoordinateLabel>Latitud</CoordinateLabel>
              <CoordinateValue>{ubicacionData.latitud.toFixed(6)}</CoordinateValue>
            </CoordinateCard>

            <CoordinateCard>
              <CoordinateLabel>Longitud</CoordinateLabel>
              <CoordinateValue>{ubicacionData.longitud.toFixed(6)}</CoordinateValue>
            </CoordinateCard>
          </View>*/}	

          <Text style={{ marginTop: 10, fontSize: 11, color: '#6c757d', lineHeight: 16 }}>
            Consejo: si el GPS está activo pero la ubicación no se mueve, actualiza y revisa el historial.
          </Text>
        </InfoSection>
      </Container>
    </ScrollView>
  );
};

export default CollarLocationScreen;

// Mobile/src/screens/CollarScreen.js — Mensajes cortos, reales, sin alarmar, sin emojis en textos
import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  Alert
} from 'react-native';
import { ref, onValue } from 'firebase/database';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { db } from '../../config/firebaseConfig';
import HistorialService from '../../services/historialCollar';
import { useSettings } from '../../context/SettingsContext';
import { evaluateCollarAndNotify } from '../../services/collarNotificationService';
import {
  Container,
  MetricCard, MetricTitle, MetricValue, MetricUnit, MetricsGrid,
  StatusCard, StatusTitle, StatusDescription, StatusIcon,
  ActionButton, ActionButtonText, ActionButtonsContainer,
  WellnessCard, WellnessIndicator, WellnessScore, WellnessText,
  LastUpdate
} from '../../styles/CollarStyles';

const CollarScreen = () => {
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';

  const palette = {
    background: isDark ? '#0f172a' : '#eef2f5',
    cardBackground: isDark ? '#1e293b' : '#e8f5e8',
    cardBorder: isDark ? '#334155' : '#28a745',
    textPrimary: isDark ? '#f1f5f9' : '#155724',
    textSecondary: isDark ? '#94a3b8' : '#4b5563',
    textMuted: isDark ? '#94a3b8' : '#6c757d',
    error: isDark ? '#f87171' : '#b71c1c',
    primary: '#42a8a1',
  };

  const [datosCollar, setDatosCollar] = useState({
    temperatura: {
      ambiente: 0,
      mascota: 0,
      diferencia: 0,
      estado: 'Evaluando...',
      descripcion: 'Obteniendo datos...',
      confortTermico: '',
      color: '#666',
      emoji: ''
    },
    comportamiento: {
      nivelSonido: 0,
      estado: 'Analizando...',
      descripcion: 'Procesando actividad...',
      color: '#666',
      emoji: '',
      consejo: ''
    },
    ubicacion: {
      latitud: 0,
      longitud: 0,
      coordenadas: '0, 0',
      estado: 'GPS no disponible'
    },
    bienestar: {
      general: 'Evaluando...',
      recomendacion: 'Obteniendo datos...',
      color: '#666',
      puntuacion: 0
    },
    conectado: false,
    ultima_actualizacion: null
  });

  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [guardadoAutomaticoActivo, setGuardadoAutomaticoActivo] = useState(false);

  const redondear = (n, dec = 1) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Number(num.toFixed(dec));
  };

  const consejoAmbiente = (tempA) => {
    const tA = Number(tempA);
    if (!Number.isFinite(tA)) return t('collar.environment.advice.default');
    if (tA >= 30) return t('collar.environment.advice.hot');
    if (tA >= 24) return t('collar.environment.advice.warm');
    if (tA >= 18) return t('collar.environment.advice.cool');
    return t('collar.environment.advice.cold');
  };

  const interpretarComportamiento = (nivelSonido) => {
    const nivel = Number(nivelSonido) || 0;

    if (nivel <= 15) {
      return {
        estado: t('collar.behavior.states.resting'),
        descripcion: t('collar.behavior.descriptions.resting'),
        color: '#4caf50',
        emoji: '',
        consejo: t('collar.behavior.tips.resting')
      };
    }
    if (nivel <= 35) {
      return {
        estado: t('collar.behavior.states.calm'),
        descripcion: t('collar.behavior.descriptions.calm'),
        color: '#2196f3',
        emoji: '',
        consejo: t('collar.behavior.tips.calm')
      };
    }
    if (nivel <= 55) {
      return {
        estado: t('collar.behavior.states.active'),
        descripcion: t('collar.behavior.descriptions.active'),
        color: '#00bcd4',
        emoji: '',
        consejo: t('collar.behavior.tips.active')
      };
    }
    if (nivel <= 75) {
      return {
        estado: t('collar.behavior.states.very_active'),
        descripcion: t('collar.behavior.descriptions.very_active'),
        color: '#ff9800',
        emoji: '',
        consejo: t('collar.behavior.tips.very_active')
      };
    }
    if (nivel <= 90) {
      return {
        estado: t('collar.behavior.states.restless'),
        descripcion: t('collar.behavior.descriptions.restless'),
        color: '#ff5722',
        emoji: '',
        consejo: t('collar.behavior.tips.restless')
      };
    }
    return {
      estado: t('collar.behavior.states.very_upset'),
      descripcion: t('collar.behavior.descriptions.very_upset'),
      color: '#b71c1c',
      emoji: '',
      consejo: t('collar.behavior.tips.very_upset')
    };
  };

  const interpretarEstadoTermico = (tempMascota_raw, tempAmbiente_raw) => {
    const tempM = Number(tempMascota_raw) || 0;
    const tempA = Number(tempAmbiente_raw) || 0;
    const diferencia = Number((tempM - tempA).toFixed(2));

    let estado = t('collar.thermal.states.evaluating');
    let color = '#4caf50';
    let descripcion = t('collar.thermal.descriptions.reading');
    let urgencia = 'ninguna';
    let emoji = '';

    if (tempM > 0 && tempM < 36.0) {
      estado = t('collar.thermal.states.low');
      color = '#1565c0';
      urgencia = 'media';
      descripcion = t('collar.thermal.descriptions.low');
    } else if (tempM < 37.5) {
      estado = t('collar.thermal.states.a_bit_low');
      color = '#2196f3';
      urgencia = 'baja';
      descripcion = t('collar.thermal.descriptions.a_bit_low');
    } else if (tempM <= 39.4) {
      estado = t('collar.thermal.states.normal');
      color = '#4caf50';
      urgencia = 'ninguna';
      descripcion = t('collar.thermal.descriptions.normal');
    } else if (tempM <= 39.9) {
      estado = t('collar.thermal.states.a_bit_high');
      color = '#ff9800';
      urgencia = 'baja';
      descripcion = t('collar.thermal.descriptions.a_bit_high');
    } else if (tempM <= 40.5) {
      estado = t('collar.thermal.states.high');
      color = '#ff5722';
      urgencia = 'media';
      descripcion = t('collar.thermal.descriptions.high');
    } else {
      estado = t('collar.thermal.states.very_high');
      color = '#b71c1c';
      urgencia = 'alta';
      descripcion = t('collar.thermal.descriptions.very_high');
    }

    const absDif = Math.abs(diferencia);
    let confortTermico = '';
    if (absDif < 0.5) confortTermico = t('collar.thermal.comfort.very_similar');
    else if (absDif <= 1.5) confortTermico = t('collar.thermal.comfort.slight_difference');
    else if (absDif <= 3.0) confortTermico = t('collar.thermal.comfort.noticeable_difference');
    else confortTermico = t('collar.thermal.comfort.big_difference');

    return { estado, descripcion, color, urgencia, diferencia, confortTermico, tempM, tempA, emoji };
  };

  const evaluarBienestarGeneral = (termico, comportamiento) => {
    const nivel = Number(comportamiento.nivelSonido) || 0;

    if (termico.urgencia === 'alta' || nivel > 90) {
      return {
        general: t('collar.wellness.states.attention'),
        recomendacion: t('collar.wellness.recommendations.attention'),
        color: '#b71c1c',
        puntuacion: 30
      };
    }

    if (termico.urgencia === 'media' || nivel > 75) {
      return {
        general: t('collar.wellness.states.monitoring'),
        recomendacion: t('collar.wellness.recommendations.monitoring'),
        color: '#ff5722',
        puntuacion: 55
      };
    }

    if (termico.urgencia === 'baja' || nivel > 55) {
      return {
        general: t('collar.wellness.states.slight_variation'),
        recomendacion: t('collar.wellness.recommendations.slight_variation'),
        color: '#ff9800',
        puntuacion: 70
      };
    }

    return {
      general: t('collar.wellness.states.stable'),
      recomendacion: t('collar.wellness.recommendations.stable'),
      color: '#4caf50',
      puntuacion: 90
    };
  };

  const procesarDatos = (data) => {
    if (!data) return;

    const tempMascota = data.temperatura?.mascota ?? 0;
    const tempAmbiente = data.temperatura?.ambiente ?? 0;
    const nivelSonido = data.sonido ?? 0;
    const posicion = data.posicion ?? {};

    const termico = interpretarEstadoTermico(tempMascota, tempAmbiente);
    const comportamiento = interpretarComportamiento(nivelSonido);
    const bienestar = evaluarBienestarGeneral(termico, comportamiento);

    evaluateCollarAndNotify({
      temperaturaMascota: Number(tempMascota) || 0,
      temperaturaAmbiente: Number(tempAmbiente) || 0,
      nivelSonido: Number(nivelSonido) || 0,
    });

    const ubicacion = {
      latitud: Number(posicion.latitud) || 0,
      longitud: Number(posicion.longitud) || 0,
      coordenadas: (posicion.latitud && posicion.longitud)
        ? `${posicion.latitud}, ${posicion.longitud}`
        : t('collar.location.gps_not_available'),
      estado: (posicion.latitud && posicion.longitud)
        ? t('collar.location.gps_active')
        : t('collar.location.no_signal')
    };

    setDatosCollar({
      temperatura: {
        ambiente: termico.tempA,
        mascota: termico.tempM,
        diferencia: termico.diferencia,
        estado: termico.estado,
        descripcion: termico.descripcion,
        confortTermico: termico.confortTermico,
        color: termico.color,
        emoji: ''
      },
      comportamiento: {
        nivelSonido,
        estado: comportamiento.estado,
        descripcion: comportamiento.descripcion,
        color: comportamiento.color,
        emoji: '',
        consejo: comportamiento.consejo
      },
      ubicacion,
      bienestar,
      conectado: true,
      ultima_actualizacion: new Date().toLocaleString(
        i18n.language === 'en' ? 'en-US' : 'es-BO',
        { hour12: false }
      )
    });

    setCargando(false);
  };

  const connectToFirebase = () => {
    const collarRef = ref(db, 'AnimTech/device01');
    return onValue(
      collarRef,
      (snapshot) => {
        const data = snapshot.val();
        procesarDatos(data);
      },
      (errorFirebase) => {
        setError(t('collar.alerts.firebase_error'));
        console.error(errorFirebase);
        setCargando(false);
      }
    );
  };

  useEffect(() => {
    const unsub = connectToFirebase();
    HistorialService.iniciarGuardadoAutomatico();
    setGuardadoAutomaticoActivo(true);

    return () => {
      if (typeof unsub === 'function') unsub();
      HistorialService.detenerGuardadoAutomatico();
      setGuardadoAutomaticoActivo(false);
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    connectToFirebase();
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const handleShowGraphs = () => navigation.navigate('CollarGraphs');
  const handleShowLocation = () =>
    navigation.navigate('CollarLocation', { ubicacion: datosCollar.ubicacion });
  const handleShowHistorial = () => navigation.navigate('CollarHistorial');

  if (cargando) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: palette.background
        }}
      >
        <ActivityIndicator size="large" color={palette.primary} />
        <Text
          style={{
            marginTop: 15,
            fontSize: 16,
            color: palette.textSecondary,
            fontWeight: '500'
          }}
        >
          {t('collar.loading.connecting')}
        </Text>
      </View>
    );
  }

  const tm = redondear(datosCollar.temperatura.mascota, 1);
  const ta = redondear(datosCollar.temperatura.ambiente, 1);
  const dif = redondear(datosCollar.temperatura.diferencia, 1);
  const ns = Number(datosCollar.comportamiento.nivelSonido) || 0;
  const tipAmbiente = consejoAmbiente(ta);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[palette.primary]}
          tintColor={palette.primary}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <Container isDark={isDark}>
        <WellnessCard isDark={isDark} statusColor={datosCollar.bienestar.color}>
          <WellnessIndicator color={datosCollar.bienestar.color}>
            <WellnessScore>{datosCollar.bienestar.puntuacion}</WellnessScore>
            <WellnessText>{t('collar.labels.wellness')}</WellnessText>
          </WellnessIndicator>
          <View style={{ flex: 1, marginLeft: 20 }}>
            <StatusTitle isDark={isDark}>{datosCollar.bienestar.general}</StatusTitle>
            <StatusDescription isDark={isDark}>
              {datosCollar.bienestar.recomendacion}
            </StatusDescription>
          </View>
        </WellnessCard>

        <MetricsGrid>
          <MetricCard isDark={isDark}>
            <MetricTitle isDark={isDark}>{t('collar.metrics.body_temperature')}</MetricTitle>
            <MetricValue color={datosCollar.temperatura.color}>
              {tm.toFixed(1)}
              <MetricUnit isDark={isDark}> °C</MetricUnit>
            </MetricValue>
            <Text
              style={{
                fontSize: 11,
                color: palette.textMuted,
                marginTop: 4,
                fontWeight: '500'
              }}
            >
              {datosCollar.temperatura.estado}
            </Text>
          </MetricCard>

          <MetricCard isDark={isDark}>
            <MetricTitle isDark={isDark}>{t('collar.metrics.activity_estimated')}</MetricTitle>
            <MetricValue color={datosCollar.comportamiento.color}>
              {ns}
              <MetricUnit isDark={isDark}> %</MetricUnit>
            </MetricValue>
            <Text
              style={{
                fontSize: 11,
                color: palette.textMuted,
                marginTop: 4,
                fontWeight: '500'
              }}
            >
              {datosCollar.comportamiento.estado}
            </Text>
          </MetricCard>
        </MetricsGrid>

        <MetricsGrid>
          <MetricCard isDark={isDark}>
            <MetricTitle isDark={isDark}>{t('collar.metrics.environment_temperature')}</MetricTitle>
            <MetricValue color={palette.textMuted}>
              {ta.toFixed(1)}
              <MetricUnit isDark={isDark}> °C</MetricUnit>
            </MetricValue>
            <Text style={{ fontSize: 11, color: palette.textMuted, marginTop: 4 }}>
              {tipAmbiente}
            </Text>
          </MetricCard>

          <MetricCard isDark={isDark}>
            <MetricTitle isDark={isDark}>
              {t('collar.metrics.body_vs_environment_difference')}
            </MetricTitle>
            <MetricValue color="#ff9800">
              {dif >= 0 ? `+${dif.toFixed(1)}` : dif.toFixed(1)}
              <MetricUnit isDark={isDark}> °C</MetricUnit>
            </MetricValue>
            <Text style={{ fontSize: 11, color: palette.textMuted, marginTop: 4 }}>
              {datosCollar.temperatura.confortTermico}
            </Text>
          </MetricCard>
        </MetricsGrid>

        <StatusCard isDark={isDark} statusColor={datosCollar.temperatura.color}>
          <StatusIcon />
          <View style={{ flex: 1 }}>
            <StatusTitle isDark={isDark}>
              {t('collar.sections.temperature_interpretation')}
            </StatusTitle>
            <StatusDescription isDark={isDark}>
              {datosCollar.temperatura.descripcion}
            </StatusDescription>
            <StatusDescription
              isDark={isDark}
              style={{ fontSize: 11, color: palette.textMuted }}
            >
              {t('collar.sections.temperature_tip')}
            </StatusDescription>
          </View>
        </StatusCard>

        <StatusCard isDark={isDark} statusColor={datosCollar.comportamiento.color}>
          <StatusIcon />
          <View style={{ flex: 1 }}>
            <StatusTitle isDark={isDark}>
              {t('collar.sections.activity_interpretation')}
            </StatusTitle>
            <StatusDescription isDark={isDark}>
              {datosCollar.comportamiento.descripcion}
            </StatusDescription>
            <StatusDescription
              isDark={isDark}
              style={{ fontSize: 11, color: palette.textMuted }}
            >
              {datosCollar.comportamiento.consejo}
            </StatusDescription>
          </View>
        </StatusCard>

        <ActionButtonsContainer>
          <ActionButton isDark={isDark} onPress={handleShowGraphs}>
            <StatusIcon style={{ fontSize: 15 }}>📊</StatusIcon>
            <ActionButtonText>{t('collar.actions.charts')}</ActionButtonText>
          </ActionButton>

          <ActionButton isDark={isDark} onPress={handleShowLocation}>
            <StatusIcon style={{ fontSize: 15 }}>📍</StatusIcon>
            <ActionButtonText>{t('collar.actions.gps_location')}</ActionButtonText>
          </ActionButton>
        </ActionButtonsContainer>

        <ActionButtonsContainer>
          <ActionButton isDark={isDark} onPress={handleShowHistorial}>
            <StatusIcon style={{ fontSize: 15 }}>📈</StatusIcon>
            <ActionButtonText>{t('collar.actions.history')}</ActionButtonText>
          </ActionButton>

          <ActionButton
            isDark={isDark}
            onPress={() => {
              Alert.alert(
                t('collar.system_info.title'),
                `${t('collar.system_info.auto_save')}: ${
                  guardadoAutomaticoActivo
                    ? t('collar.system_info.active')
                    : t('collar.system_info.inactive')
                }\n\n` +
                  `${t('collar.system_info.saved_by_date')}\n` +
                  `${t('collar.system_info.real_time_reading')}\n` +
                  `${t('collar.system_info.last_update')}: ${datosCollar.ultima_actualizacion}\n\n` +
                  `${t('collar.system_info.saved_data')}\n\n` +
                  `${t('collar.system_info.note')}`,
                [{ text: t('collar.system_info.understood'), style: 'default' }]
              );
            }}
          >
            <StatusIcon style={{ fontSize: 15 }}>ℹ️</StatusIcon>
            <ActionButtonText>{t('collar.actions.system_info')}</ActionButtonText>
          </ActionButton>
        </ActionButtonsContainer>

        <LastUpdate isDark={isDark}>
          {t('collar.labels.last_update')}: {datosCollar.ultima_actualizacion}
        </LastUpdate>

        <View
          style={{
            backgroundColor: palette.cardBackground,
            padding: 15,
            borderRadius: 10,
            marginTop: 15,
            borderLeftWidth: 4,
            borderLeftColor: palette.cardBorder
          }}
        >
          <Text
            style={{
              fontSize: 15,
              color: palette.textPrimary,
              fontWeight: '700',
              marginBottom: 8
            }}
          >
            {t('collar.backup.title')}
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: palette.textPrimary,
              lineHeight: 18
            }}
          >
            {t('collar.backup.line1')}{'\n'}
            {t('collar.backup.line2')}{'\n'}
            {t('collar.backup.line3')}
          </Text>
        </View>

        {!!error && (
          <View style={{ marginTop: 12 }}>
            <Text style={{ fontSize: 12, color: palette.error }}>
              {error}
            </Text>
          </View>
        )}
      </Container>
    </ScrollView>
  );
};

export default CollarScreen;
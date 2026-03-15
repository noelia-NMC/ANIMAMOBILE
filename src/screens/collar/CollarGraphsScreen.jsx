// Mobile/src/screens/CollarGraphsScreen.js
// ✅ NO crea registros si no hay datos nuevos
// ✅ NO duplica listeners en refresh
// ✅ Modo "Sin conexión" si no hay cambios por X segundos
// ✅ Temperatura smart: 28 => 28, 2800 => 28.00

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ScrollView, View, Text, ActivityIndicator, RefreshControl } from 'react-native';
import PagerView from 'react-native-pager-view';
import { ref, onValue } from 'firebase/database';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';
import { db } from '../../config/firebaseConfig';

import {
  Container, ChartContainer, ChartTitle,
  SimpleChart, ChartBar, ChartLabel, ChartValue,
  LineChart, LinePoint,
  HistoryContainer, HistoryItem, HistoryTime, HistoryData,
  SectionTitle, InfoSection
} from '../../styles/CollarStyles';

const STALE_MS = 25000; // si en 25s no cambia nada, consideramos "sin conexión"

const CollarGraphsScreen = () => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';

  const palette = {
    background: isDark ? '#0f172a' : '#f8f9fa',
    textPrimary: isDark ? '#f1f5f9' : '#111827',
    textSecondary: isDark ? '#94a3b8' : '#6c757d',
    error: isDark ? '#f87171' : '#dc3545',
    card: isDark ? '#1e293b' : '#ffffff',
    primary: '#42a8a1',
  };

  const [historialDatos, setHistorialDatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [tempSlideIndex, setTempSlideIndex] = useState(0);

  const [conectado, setConectado] = useState(false);
  const [ultimaLectura, setUltimaLectura] = useState(null);

  // refs para evitar duplicados y controlar conexión real
  const unsubRef = useRef(null);
  const lastSignatureRef = useRef(null);
  const lastLiveAtRef = useRef(0);

  // -------------------------
  // Helpers
  // -------------------------
  const redondear = (n, dec = 1) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Number(num.toFixed(dec));
  };

  // ✅ temperatura "smart"
  // - si llega 28 => 28
  // - si llega 2800 => 28.00 (div/100)
  const procesarTemperatura = (temp) => {
    const n = Number(temp);
    if (!Number.isFinite(n)) return 0;
    if (Math.abs(n) > 80) return n / 100; // asume centésimas
    return n;
  };

  const interpretarActividad = (nivel) => {
    const n = Number(nivel) || 0;
    if (n <= 15) return t('collar.behavior.states.resting');
    if (n <= 35) return t('collar.behavior.states.calm');
    if (n <= 55) return t('collar.behavior.states.active');
    if (n <= 75) return t('collar.behavior.states.very_active');
    if (n <= 90) return t('collar.behavior.states.restless');
    return t('collar.behavior.states.very_upset');
  };

  const consejoRapidoTemperatura = (tempCorporal) => {
    const temp = Number(tempCorporal) || 0;
    if (temp > 0 && temp < 37.0) return t('collarGraphs.tips.temperature.low');
    if (temp <= 39.4) return t('collarGraphs.tips.temperature.stable');
    if (temp <= 39.9) return t('collarGraphs.tips.temperature.a_bit_high');
    if (temp <= 40.5) return t('collarGraphs.tips.temperature.high');
    return t('collarGraphs.tips.temperature.very_high');
  };

  const consejoRapidoActividad = (sonido) => {
    const s = Number(sonido) || 0;
    if (s <= 35) return t('collarGraphs.tips.activity.rest');
    if (s <= 75) return t('collarGraphs.tips.activity.normal_high');
    return t('collarGraphs.tips.activity.high');
  };

  // -------------------------
  // Control de conexión real (si no hay cambios, desconectado)
  // -------------------------
  const evaluarConexion = useCallback(() => {
    const ahora = Date.now();
    const diff = ahora - (lastLiveAtRef.current || 0);
    const isOnline = diff > 0 && diff <= STALE_MS;
    setConectado(isOnline);
  }, []);

  useEffect(() => {
    const interval = setInterval(evaluarConexion, 2000);
    return () => clearInterval(interval);
  }, [evaluarConexion]);

  // -------------------------
  // Firebase (1 listener real, sin duplicados)
  // -------------------------
  const detenerListener = () => {
    if (typeof unsubRef.current === 'function') {
      unsubRef.current();
      unsubRef.current = null;
    }
  };

  const iniciarListener = useCallback(() => {
    try {
      detenerListener();

      const collarRef = ref(db, 'AnimTech/device01');

      unsubRef.current = onValue(
        collarRef,
        (snapshot) => {
          const data = snapshot.val();
          setCargando(false);
          setRefreshing(false);
          setError(null);

          if (!data) return;

          // Lecturas actuales
          const tempMascota = procesarTemperatura(data.temperatura?.mascota ?? 0);
          const tempAmbiente = procesarTemperatura(data.temperatura?.ambiente ?? 0);
          const sonido = Number(data.sonido ?? 0);

          // Firma para detectar cambios reales (evita registros falsos)
          const signature = `${tempMascota}|${tempAmbiente}|${sonido}`;

          // Guardamos la hora de lectura (aunque no cambie)
          const ahora = new Date();
          const fechaHora = ahora.toLocaleString(i18n.language === 'en' ? 'en-US' : 'es-BO', { hour12: false });
          setUltimaLectura(fechaHora);

          // ✅ Si NO cambió el dato, NO guardes registro
          if (signature === lastSignatureRef.current) {
            // si no cambia por mucho tiempo, lo marcará como sin conexión en el interval
            return;
          }

          // ✅ Cambió => se considera lectura “viva”
          lastSignatureRef.current = signature;
          lastLiveAtRef.current = Date.now();
          setConectado(true);

          const tiempo = ahora.toLocaleTimeString(i18n.language === 'en' ? 'en-US' : 'es-BO', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          });

          const nuevoDato = {
            tiempo,
            tempMascota,
            tempAmbiente,
            diferencia: tempMascota - tempAmbiente,
            sonido,
            actividad: interpretarActividad(sonido),
            timestamp: fechaHora
          };

          setHistorialDatos((prev) => {
            const nuevo = [...prev, nuevoDato];
            return nuevo.slice(-20);
          });
        },
        (errFirebase) => {
          console.error('Error cargando historial:', errFirebase);
          setError(t('collarGraphs.alerts.load_history_error'));
          setCargando(false);
          setRefreshing(false);
          setConectado(false);
        }
      );
    } catch (err) {
      console.error('Error conectando:', err);
      setError(t('collarGraphs.alerts.connection_error'));
      setCargando(false);
      setRefreshing(false);
      setConectado(false);
    }
  }, [i18n.language, t]);

  useEffect(() => {
    iniciarListener();
    return () => detenerListener();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setHistorialDatos([]);
    setTempSlideIndex(0);
    lastSignatureRef.current = null;
    lastLiveAtRef.current = 0;
    setConectado(false);
    iniciarListener();
    setTimeout(() => setRefreshing(false), 900);
  }, [iniciarListener]);

  // -------------------------
  // UI: Charts
  // -------------------------
  const EmptyChart = ({ title, message }) => (
    <ChartContainer isDark={isDark}>
      <ChartTitle isDark={isDark}>{title}</ChartTitle>
      <Text style={{ textAlign: 'center', color: palette.textSecondary, padding: 18, fontSize: 13 }}>
        {message || t('collarGraphs.empty.no_data_yet')}
      </Text>
    </ChartContainer>
  );

  const StatsRow = ({ values, unit = '', decimals = 1 }) => {
    if (!values || values.length === 0) return null;
    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);
    const avgValue = values.reduce((a, b) => a + b, 0) / values.length;

    return (
      <View style={{ paddingHorizontal: 15, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 12, color: '#1f8a84', fontWeight: '800' }}>
            {t('collarGraphs.stats.max')}: {redondear(maxValue, decimals).toFixed(decimals)}{unit}
          </Text>
          <Text style={{ fontSize: 12, color: '#dc3545', fontWeight: '800' }}>
            {t('collarGraphs.stats.min')}: {redondear(minValue, decimals).toFixed(decimals)}{unit}
          </Text>
          <Text style={{ fontSize: 12, color: palette.textPrimary, fontWeight: '800' }}>
            {t('collarGraphs.stats.avg')}: {redondear(avgValue, decimals).toFixed(decimals)}{unit}
          </Text>
        </View>
      </View>
    );
  };

  const formatValue = (value, type) => {
    const v = Number(value) || 0;
    if (type === 'temp') return `${redondear(v, 1).toFixed(1)}°C`;
    if (type === 'diff') return `${redondear(v, 1).toFixed(1)}°C`;
    if (type === 'sound') return `${Math.round(v)}%`;
    return String(v);
  };

  const SimpleLineChart = ({ data, title, color = '#42a8a1', dataKey, valueType = 'temp' }) => {
    // ✅ si no está conectado, NO muestres charts “activos”
    if (!conectado) {
      return (
        <EmptyChart
          title={title}
          message={
            ultimaLectura
              ? `${t('collarGraphs.connection.offline_prefix')} ${ultimaLectura}`
              : t('collarGraphs.connection.waiting_readings')
          }
        />
      );
    }

    if (!data || data.length === 0) return <EmptyChart title={title} />;

    const sliced = data.slice(-10);
    const valores = sliced.map((item) => Number(item[dataKey]) || 0);

    const maxValue = Math.max(...valores);
    const minValue = Math.min(...valores);
    const range = maxValue - minValue || 1;

    return (
      <ChartContainer isDark={isDark}>
        <ChartTitle isDark={isDark}>{title}</ChartTitle>
        <StatsRow values={valores} unit={valueType === 'sound' ? '%' : '°C'} decimals={valueType === 'sound' ? 0 : 1} />

        <LineChart isDark={isDark}>
          {sliced.map((item, index) => {
            const value = Number(item[dataKey]) || 0;
            const height = ((value - minValue) / range) * 100 + 10;
            const leftPosition = sliced.length === 1 ? 0 : (index / (sliced.length - 1)) * 100;

            return (
              <LinePoint
                key={index}
                color={color}
                style={{ left: `${leftPosition}%`, bottom: `${height}%` }}
              />
            );
          })}
        </LineChart>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, marginTop: 10 }}>
          {sliced.map((item, index) => (
            <View key={index} style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 10, color: palette.textSecondary }}>{item.tiempo}</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: palette.textPrimary }}>
                {formatValue(item[dataKey], valueType)}
              </Text>
            </View>
          ))}
        </View>
      </ChartContainer>
    );
  };

  const SimpleBarChart = ({ data, title, color = '#42a8a1', dataKey, valueType = 'temp' }) => {
    // ✅ si no está conectado, NO muestres charts “activos”
    if (!conectado) {
      return (
        <EmptyChart
          title={title}
          message={
            ultimaLectura
              ? `${t('collarGraphs.connection.offline_prefix')} ${ultimaLectura}`
              : t('collarGraphs.connection.waiting_readings')
          }
        />
      );
    }

    if (!data || data.length === 0) return <EmptyChart title={title} />;

    const sliced = data.slice(-8);
    const valores = sliced.map((item) => Number(item[dataKey]) || 0);

    const maxValue = Math.max(...valores);
    const minValue = Math.min(...valores);
    const range = maxValue - minValue || 1;

    return (
      <ChartContainer isDark={isDark}>
        <ChartTitle isDark={isDark}>{title}</ChartTitle>
        <StatsRow values={valores} unit={valueType === 'sound' ? '%' : '°C'} decimals={valueType === 'sound' ? 0 : 1} />

        <SimpleChart>
          {sliced.map((item, index) => {
            const value = Number(item[dataKey]) || 0;
            const height = Math.max(((value - minValue) / range) * 120 + 15, 8);

            return (
              <View key={index} style={{ alignItems: 'center', flex: 1 }}>
                <ChartBar color={color} height={height} />
                <ChartLabel isDark={isDark}>{item.tiempo}</ChartLabel>
                <ChartValue isDark={isDark}>{formatValue(value, valueType)}</ChartValue>
              </View>
            );
          })}
        </SimpleChart>
      </ChartContainer>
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
          {t('collarGraphs.loading')}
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

  // -------------------------
  // Consejos (solo si hay datos reales)
  // -------------------------
  const ultimo = historialDatos.length > 0 ? historialDatos[historialDatos.length - 1] : null;
  const consejoTemp = ultimo ? consejoRapidoTemperatura(ultimo.tempMascota) : t('collarGraphs.connection.waiting_readings_short');
  const consejoAct = ultimo ? consejoRapidoActividad(ultimo.sonido) : '';

  const promTempMascota =
    historialDatos.length > 0
      ? historialDatos.reduce((acc, item) => acc + (Number(item.tempMascota) || 0), 0) / historialDatos.length
      : 0;

  const promSonido =
    historialDatos.length > 0
      ? historialDatos.reduce((acc, item) => acc + (Number(item.sonido) || 0), 0) / historialDatos.length
      : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[palette.primary]} tintColor={palette.primary} />}
      showsVerticalScrollIndicator={false}
    >
      <Container isDark={isDark}>
        {/* Estado de conexión */}
        <InfoSection isDark={isDark} style={{ borderLeftWidth: 6, borderLeftColor: conectado ? '#28a745' : '#dc3545' }}>
          <SectionTitle isDark={isDark}>{t('collarGraphs.sections.collar_status')}</SectionTitle>
          <Text style={{ fontSize: 13, color: palette.textPrimary }}>
            {conectado ? t('collarGraphs.connection.connected') : t('collarGraphs.connection.disconnected')}
          </Text>
          {!!ultimaLectura && (
            <Text style={{ marginTop: 6, fontSize: 12, color: palette.textSecondary }}>
              {t('collar.labels.last_update')}: {ultimaLectura}
            </Text>
          )}
        </InfoSection>

        {/* Consejos */}
        <InfoSection isDark={isDark} style={{ borderLeftWidth: 6, borderLeftColor: '#42a8a1' }}>
          <SectionTitle isDark={isDark}>{t('collarGraphs.sections.quick_tips')}</SectionTitle>

          <Text style={{ fontSize: 12, color: palette.textSecondary, marginBottom: 6 }}>
            {t('collarGraphs.sections.temperature')}
          </Text>
          <Text style={{ fontSize: 13, color: palette.textPrimary, lineHeight: 18 }}>
            {conectado ? consejoTemp : t('collarGraphs.connection.connected_tip_placeholder')}
          </Text>

          {!!conectado && !!consejoAct && (
            <>
              <View style={{ height: 10 }} />
              <Text style={{ fontSize: 12, color: palette.textSecondary, marginBottom: 6 }}>
                {t('collarGraphs.sections.activity')}
              </Text>
              <Text style={{ fontSize: 13, color: palette.textPrimary, lineHeight: 18 }}>
                {consejoAct}
              </Text>
            </>
          )}
        </InfoSection>

        {/* TEMPERATURA (CARRUSEL) */}
        <InfoSection isDark={isDark} style={{ borderLeftWidth: 6, borderLeftColor: '#dc3545' }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <SectionTitle isDark={isDark}>{t('collarGraphs.sections.temperature')}</SectionTitle>
            <Text style={{ color: palette.textPrimary, fontSize: 12, fontWeight: '800' }}>
              {tempSlideIndex + 1}/3
            </Text>
          </View>
          <Text style={{ marginTop: 2, fontSize: 12, color: palette.textSecondary }}>
            {t('collarGraphs.sections.swipe_hint')}
          </Text>
        </InfoSection>

        <View style={{ height: 320, marginTop: 2, marginBottom: 10 }}>
          <PagerView
            style={{ flex: 1 }}
            initialPage={0}
            onPageSelected={(e) => setTempSlideIndex(e.nativeEvent.position)}
          >
            <View key="temp1">
              <SimpleLineChart
                data={historialDatos}
                title={t('collarGraphs.charts.body_temperature')}
                color="#dc3545"
                dataKey="tempMascota"
                valueType="temp"
              />
            </View>

            <View key="temp2">
              <SimpleBarChart
                data={historialDatos}
                title={t('collarGraphs.charts.environment_temperature')}
                color="#17a2b8"
                dataKey="tempAmbiente"
                valueType="temp"
              />
            </View>

            <View key="temp3">
              <SimpleLineChart
                data={historialDatos}
                title={t('collarGraphs.charts.body_vs_environment_difference')}
                color="#fd7e14"
                dataKey="diferencia"
                valueType="diff"
              />
            </View>
          </PagerView>
        </View>

        {/* ACTIVIDAD */}
        <InfoSection isDark={isDark} style={{ borderLeftWidth: 6, borderLeftColor: '#6f42c1' }}>
          <SectionTitle isDark={isDark}>{t('collar.metrics.activity_estimated')}</SectionTitle>
          <SimpleBarChart
            data={historialDatos}
            title={t('collarGraphs.charts.activity_by_sound')}
            color="#6f42c1"
            dataKey="sonido"
            valueType="sound"
          />
        </InfoSection>

        {/* RESUMEN (solo si está conectado y hay datos) */}
        {conectado && historialDatos.length > 0 && (
          <InfoSection isDark={isDark} style={{ borderLeftWidth: 6, borderLeftColor: '#42a8a1' }}>
            <SectionTitle isDark={isDark}>{t('collarGraphs.sections.summary')}</SectionTitle>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <View
                style={{
                  width: '48%',
                  backgroundColor: palette.card,
                  padding: 14,
                  borderRadius: 14,
                  alignItems: 'center',
                  elevation: 2,
                }}
              >
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#dc3545' }}>
                  {redondear(promTempMascota, 1).toFixed(1)}°C
                </Text>
                <Text style={{ fontSize: 12, color: palette.textSecondary, textAlign: 'center' }}>
                  {t('collarGraphs.summary.avg_temp')}
                </Text>
              </View>

              <View
                style={{
                  width: '48%',
                  backgroundColor: palette.card,
                  padding: 14,
                  borderRadius: 14,
                  alignItems: 'center',
                  elevation: 2,
                }}
              >
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#6f42c1' }}>
                  {Math.round(promSonido)}%
                </Text>
                <Text style={{ fontSize: 12, color: palette.textSecondary, textAlign: 'center' }}>
                  {t('collarGraphs.summary.avg_activity')}
                </Text>
              </View>
            </View>
          </InfoSection>
        )}

        {/* HISTORIAL DETALLADO: solo si conectado */}
        <HistoryContainer isDark={isDark} style={{ borderLeftWidth: 6, borderLeftColor: palette.textPrimary }}>
          <ChartTitle isDark={isDark}>{t('collarGraphs.sections.detailed_records')}</ChartTitle>

          {!conectado ? (
            <Text style={{ textAlign: 'center', color: palette.textSecondary, padding: 18, fontSize: 13 }}>
              {t('collarGraphs.connection.no_records_offline')}
            </Text>
          ) : (
            <ScrollView style={{ maxHeight: 290 }} showsVerticalScrollIndicator nestedScrollEnabled>
              {historialDatos.length > 0 ? (
                historialDatos.slice().reverse().map((item, index) => (
                  <HistoryItem isDark={isDark} key={index}>
                    <View style={{ flex: 1 }}>
                      <HistoryTime isDark={isDark}>{item.tiempo}</HistoryTime>
                      <Text style={{ fontSize: 11, color: palette.textSecondary }}>{item.timestamp}</Text>
                    </View>
                    <View style={{ flex: 2 }}>
                      <HistoryData isDark={isDark} style={{ fontSize: 13 }}>
                        {t('collarGraphs.records.body_temp')} {redondear(item.tempMascota, 1).toFixed(1)}°C | {t('collarGraphs.records.env_temp')} {redondear(item.tempAmbiente, 1).toFixed(1)}°C
                      </HistoryData>
                      <HistoryData isDark={isDark} style={{ fontSize: 13 }}>
                        {t('collarGraphs.records.sound')} {Math.round(item.sonido)}% - {item.actividad}
                      </HistoryData>
                    </View>
                  </HistoryItem>
                ))
              ) : (
                <Text style={{ textAlign: 'center', color: palette.textSecondary, padding: 20, fontSize: 14 }}>
                  {t('collarGraphs.empty.no_records_available')}
                </Text>
              )}
            </ScrollView>
          )}
        </HistoryContainer>
      </Container>
    </ScrollView>
  );
};

export default CollarGraphsScreen;
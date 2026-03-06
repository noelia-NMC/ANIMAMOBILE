// Mobile/src/screens/CollarGraphsScreen.js
// ✅ NO crea registros si no hay datos nuevos
// ✅ NO duplica listeners en refresh
// ✅ Modo "Sin conexión" si no hay cambios por X segundos
// ✅ Temperatura smart: 28 => 28, 2800 => 28.00

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ScrollView, View, Text, ActivityIndicator, RefreshControl } from 'react-native';
import PagerView from 'react-native-pager-view';
import { ref, onValue } from 'firebase/database';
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
    if (n <= 15) return 'En reposo';
    if (n <= 35) return 'Tranquilo';
    if (n <= 55) return 'Activo';
    if (n <= 75) return 'Muy activo';
    if (n <= 90) return 'Inquieto';
    return 'Muy alterado';
  };

  const consejoRapidoTemperatura = (tempCorporal) => {
    const t = Number(tempCorporal) || 0;
    if (t > 0 && t < 37.0) return 'Puede estar baja: abrigo ligero y vuelve a medir en 10–15 min.';
    if (t <= 39.4) return 'Se ve estable. Mantén agua y revisa el historial.';
    if (t <= 39.9) return 'Algo elevada: descanso + agua y vuelve a medir en 10–15 min.';
    if (t <= 40.5) return 'Elevada: lugar fresco, sin ejercicio. Si hay síntomas, consulta.';
    return 'Muy elevada: lugar fresco + agua. Si persiste o hay síntomas, consulta.';
  };

  const consejoRapidoActividad = (sonido) => {
    const s = Number(sonido) || 0;
    if (s <= 35) return 'Normal en reposo.';
    if (s <= 75) return 'Actividad normal/alta.';
    return 'Si se mantiene alto, revisa estrés/ruido o molestias.';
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
          const fechaHora = ahora.toLocaleString('es-BO', { hour12: false });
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

          const tiempo = ahora.toLocaleTimeString('es-BO', {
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
          setError('No se pudo cargar el historial.');
          setCargando(false);
          setRefreshing(false);
          setConectado(false);
        }
      );
    } catch (err) {
      console.error('Error conectando:', err);
      setError('Error de conexión.');
      setCargando(false);
      setRefreshing(false);
      setConectado(false);
    }
  }, []);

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
    <ChartContainer>
      <ChartTitle>{title}</ChartTitle>
      <Text style={{ textAlign: 'center', color: '#6c757d', padding: 18, fontSize: 13 }}>
        {message || 'Aún no hay datos.'}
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
            Máx: {redondear(maxValue, decimals).toFixed(decimals)}{unit}
          </Text>
          <Text style={{ fontSize: 12, color: '#dc3545', fontWeight: '800' }}>
            Mín: {redondear(minValue, decimals).toFixed(decimals)}{unit}
          </Text>
          <Text style={{ fontSize: 12, color: '#374151', fontWeight: '800' }}>
            Prom: {redondear(avgValue, decimals).toFixed(decimals)}{unit}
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
          message={ultimaLectura ? `Sin conexión. Última lectura: ${ultimaLectura}` : 'Sin conexión. Esperando lecturas...'}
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
      <ChartContainer>
        <ChartTitle>{title}</ChartTitle>
        <StatsRow values={valores} unit={valueType === 'sound' ? '%' : '°C'} decimals={valueType === 'sound' ? 0 : 1} />

        <LineChart>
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
              <Text style={{ fontSize: 10, color: '#6c757d' }}>{item.tiempo}</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#111827' }}>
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
          message={ultimaLectura ? `Sin conexión. Última lectura: ${ultimaLectura}` : 'Sin conexión. Esperando lecturas...'}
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
      <ChartContainer>
        <ChartTitle>{title}</ChartTitle>
        <StatsRow values={valores} unit={valueType === 'sound' ? '%' : '°C'} decimals={valueType === 'sound' ? 0 : 1} />

        <SimpleChart>
          {sliced.map((item, index) => {
            const value = Number(item[dataKey]) || 0;
            const height = Math.max(((value - minValue) / range) * 120 + 15, 8);

            return (
              <View key={index} style={{ alignItems: 'center', flex: 1 }}>
                <ChartBar color={color} height={height} />
                <ChartLabel>{item.tiempo}</ChartLabel>
                <ChartValue>{formatValue(value, valueType)}</ChartValue>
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
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
        <ActivityIndicator size="large" color="#42a8a1" />
        <Text style={{ marginTop: 15, fontSize: 16, color: '#6c757d', fontWeight: '500' }}>
          Cargando gráficos...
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

  // -------------------------
  // Consejos (solo si hay datos reales)
  // -------------------------
  const ultimo = historialDatos.length > 0 ? historialDatos[historialDatos.length - 1] : null;
  const consejoTemp = ultimo ? consejoRapidoTemperatura(ultimo.tempMascota) : 'Esperando lecturas...';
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
      style={{ flex: 1, backgroundColor: '#f8f9fa' }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <Container>
        {/* Estado de conexión */}
        <InfoSection style={{ borderLeftWidth: 6, borderLeftColor: conectado ? '#28a745' : '#dc3545' }}>
          <SectionTitle>Estado del collar</SectionTitle>
          <Text style={{ fontSize: 13, color: '#111827' }}>
            {conectado ? 'Conectado (lecturas en tiempo real)' : 'Sin conexión (no se guardan lecturas)'}
          </Text>
          {!!ultimaLectura && (
            <Text style={{ marginTop: 6, fontSize: 12, color: '#6c757d' }}>
              Última lectura: {ultimaLectura}
            </Text>
          )}
        </InfoSection>

        {/* Consejos */}
        <InfoSection style={{ borderLeftWidth: 6, borderLeftColor: '#42a8a1' }}>
          <SectionTitle>Consejos rápidos</SectionTitle>

          <Text style={{ fontSize: 12, color: '#6c757d', marginBottom: 6 }}>Temperatura</Text>
          <Text style={{ fontSize: 13, color: '#111827', lineHeight: 18 }}>
            {conectado ? consejoTemp : 'Cuando el collar se conecte, aquí verás recomendaciones según lecturas reales.'}
          </Text>

          {!!conectado && !!consejoAct && (
            <>
              <View style={{ height: 10 }} />
              <Text style={{ fontSize: 12, color: '#6c757d', marginBottom: 6 }}>Actividad</Text>
              <Text style={{ fontSize: 13, color: '#111827', lineHeight: 18 }}>
                {consejoAct}
              </Text>
            </>
          )}
        </InfoSection>

        {/* TEMPERATURA (CARRUSEL) */}
        <InfoSection style={{ borderLeftWidth: 6, borderLeftColor: '#dc3545' }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <SectionTitle>Temperatura</SectionTitle>
            <Text style={{ color: '#111827', fontSize: 12, fontWeight: '800' }}>
              {tempSlideIndex + 1}/3
            </Text>
          </View>
          <Text style={{ marginTop: 2, fontSize: 12, color: '#6c757d' }}>
            Desliza para cambiar de gráfico.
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
                title="Temperatura corporal"
                color="#dc3545"
                dataKey="tempMascota"
                valueType="temp"
              />
            </View>

            <View key="temp2">
              <SimpleBarChart
                data={historialDatos}
                title="Temperatura del ambiente"
                color="#17a2b8"
                dataKey="tempAmbiente"
                valueType="temp"
              />
            </View>

            <View key="temp3">
              <SimpleLineChart
                data={historialDatos}
                title="Diferencia corporal vs ambiente"
                color="#fd7e14"
                dataKey="diferencia"
                valueType="diff"
              />
            </View>
          </PagerView>
        </View>

        {/* ACTIVIDAD */}
        <InfoSection style={{ borderLeftWidth: 6, borderLeftColor: '#6f42c1' }}>
          <SectionTitle>Actividad (estimada)</SectionTitle>
          <SimpleBarChart
            data={historialDatos}
            title="Nivel de actividad por sonido"
            color="#6f42c1"
            dataKey="sonido"
            valueType="sound"
          />
        </InfoSection>

        {/* RESUMEN (solo si está conectado y hay datos) */}
        {conectado && historialDatos.length > 0 && (
          <InfoSection style={{ borderLeftWidth: 6, borderLeftColor: '#42a8a1' }}>
            <SectionTitle>Resumen</SectionTitle>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <View style={{ width: '48%', backgroundColor: '#fff', padding: 14, borderRadius: 14, alignItems: 'center', elevation: 2 }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#dc3545' }}>
                  {redondear(promTempMascota, 1).toFixed(1)}°C
                </Text>
                <Text style={{ fontSize: 12, color: '#6c757d', textAlign: 'center' }}>Temp. prom.</Text>
              </View>

              <View style={{ width: '48%', backgroundColor: '#fff', padding: 14, borderRadius: 14, alignItems: 'center', elevation: 2 }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#6f42c1' }}>
                  {Math.round(promSonido)}%
                </Text>
                <Text style={{ fontSize: 12, color: '#6c757d', textAlign: 'center' }}>Actividad prom.</Text>
              </View>
            </View>
          </InfoSection>
        )}

        {/* HISTORIAL DETALLADO: solo si conectado */}
        <HistoryContainer style={{ borderLeftWidth: 6, borderLeftColor: '#111827' }}>
          <ChartTitle>Registros detallados</ChartTitle>

          {!conectado ? (
            <Text style={{ textAlign: 'center', color: '#6c757d', padding: 18, fontSize: 13 }}>
              Sin conexión. No se generan registros para evitar datos falsos.
            </Text>
          ) : (
            <ScrollView style={{ maxHeight: 290 }} showsVerticalScrollIndicator nestedScrollEnabled>
              {historialDatos.length > 0 ? (
                historialDatos.slice().reverse().map((item, index) => (
                  <HistoryItem key={index}>
                    <View style={{ flex: 1 }}>
                      <HistoryTime>{item.tiempo}</HistoryTime>
                      <Text style={{ fontSize: 11, color: '#6c757d' }}>{item.timestamp}</Text>
                    </View>
                    <View style={{ flex: 2 }}>
                      <HistoryData style={{ fontSize: 13 }}>
                        🌡️ {redondear(item.tempMascota, 1).toFixed(1)}°C | 🏠 {redondear(item.tempAmbiente, 1).toFixed(1)}°C
                      </HistoryData>
                      <HistoryData style={{ fontSize: 13 }}>
                        🔊 {Math.round(item.sonido)}% - {item.actividad}
                      </HistoryData>
                    </View>
                  </HistoryItem>
                ))
              ) : (
                <Text style={{ textAlign: 'center', color: '#6c757d', padding: 20, fontSize: 14 }}>
                  No hay registros disponibles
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

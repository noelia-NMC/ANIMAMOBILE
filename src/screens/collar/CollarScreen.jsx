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
import { db } from '../../config/firebaseConfig';
import HistorialService from '../../services/historialCollar';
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

  const [datosCollar, setDatosCollar] = useState({
    temperatura: {
      ambiente: 0,
      mascota: 0,
      diferencia: 0,
      estado: 'Evaluando...',
      descripcion: 'Obteniendo datos...',
      confortTermico: '',
      color: '#666',
      emoji: '' // NO se mostrará en textos
    },
    comportamiento: {
      nivelSonido: 0,
      estado: 'Analizando...',
      descripcion: 'Procesando actividad...',
      color: '#666',
      emoji: '', // NO se mostrará en textos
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

  // -------------------------
  // Helpers
  // -------------------------
  const redondear = (n, dec = 1) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Number(num.toFixed(dec));
  };

  // Mensajes cortos para ambiente (solo guía)
  const consejoAmbiente = (tempA) => {
    const t = Number(tempA);
    if (!Number.isFinite(t)) return 'Agua disponible y ambiente cómodo.';
    if (t >= 30) return 'Calor: sombra y agua.';
    if (t >= 24) return 'Templado: hidrata.';
    if (t >= 18) return 'Fresco: normal.';
    return 'Frío: abrigo si tiembla.';
  };

  // -------------------------
  // Interpretar "actividad" por sonido (indicador aproximado)
  // -------------------------
  const interpretarComportamiento = (nivelSonido) => {
    const nivel = Number(nivelSonido) || 0;

    if (nivel <= 15) {
      return {
        estado: 'En reposo',
        descripcion: 'Poca actividad detectada.',
        color: '#4caf50',
        emoji: '',
        consejo: 'Normal si está descansando.'
      };
    }
    if (nivel <= 35) {
      return {
        estado: 'Tranquilo',
        descripcion: 'Actividad baja y normal.',
        color: '#2196f3',
        emoji: '',
        consejo: 'Sin acciones por ahora.'
      };
    }
    if (nivel <= 55) {
      return {
        estado: 'Activo',
        descripcion: 'Actividad moderada.',
        color: '#00bcd4',
        emoji: '',
        consejo: 'Bien. Agua si hace calor.'
      };
    }
    if (nivel <= 75) {
      return {
        estado: 'Muy activo',
        descripcion: 'Actividad alta.',
        color: '#ff9800',
        emoji: '',
        consejo: 'Si no es juego, revisa estímulos.'
      };
    }
    if (nivel <= 90) {
      return {
        estado: 'Inquieto',
        descripcion: 'Actividad muy alta.',
        color: '#ff5722',
        emoji: '',
        consejo: 'Reduce ruido y observa 5–10 min.'
      };
    }
    return {
      estado: 'Muy alterado',
      descripcion: 'Actividad extremadamente alta.',
      color: '#b71c1c',
      emoji: '',
      consejo: 'Si persiste o hay síntomas, consulta.'
    };
  };

  // -------------------------
  // Interpretar estado térmico (corto, real, sin alarmar)
  // -------------------------
  const interpretarEstadoTermico = (tempMascota_raw, tempAmbiente_raw) => {
    const tempM = Number(tempMascota_raw) || 0;
    const tempA = Number(tempAmbiente_raw) || 0;
    const diferencia = Number((tempM - tempA).toFixed(2));

    let estado = 'Evaluando...';
    let color = '#4caf50';
    let descripcion = 'Leyendo temperatura...';
    let urgencia = 'ninguna';
    let emoji = '';

    // Referencia típica: ~37.5–39.2°C (rectal). Collar = orientativo.
    if (tempM > 0 && tempM < 36.0) {
      estado = 'Baja';
      color = '#1565c0';
      urgencia = 'media';
      descripcion = 'Lectura baja. Abriga y repite medición.';
    } else if (tempM < 37.5) {
      estado = 'Algo baja';
      color = '#2196f3';
      urgencia = 'baja';
      descripcion = 'Un poco baja. Repite en 10–15 min.';
    } else if (tempM <= 39.4) {
      estado = 'Normal';
      color = '#4caf50';
      urgencia = 'ninguna';
      descripcion = 'En rango normal. Sigue monitoreo.';
    } else if (tempM <= 39.9) {
      estado = 'Algo alta';
      color = '#ff9800';
      urgencia = 'baja';
      descripcion = 'Un poco alta. Descanso + agua; repite.';
    } else if (tempM <= 40.5) {
      estado = 'Alta';
      color = '#ff5722';
      urgencia = 'media';
      descripcion = 'Alta. Lugar fresco y confirma lectura.';
    } else {
      estado = 'Muy alta';
      color = '#b71c1c';
      urgencia = 'alta';
      descripcion = 'Muy alta. Enfría el ambiente y consulta.';
    }

    // Confort térmico (corto)
    const absDif = Math.abs(diferencia);
    let confortTermico = '';
    if (absDif < 0.5) confortTermico = 'Ambiente similar al cuerpo.';
    else if (absDif <= 1.5) confortTermico = 'Diferencia leve.';
    else if (absDif <= 3.0) confortTermico = 'Diferencia notable.';
    else confortTermico = 'Diferencia grande: revisa comodidad.';

    return { estado, descripcion, color, urgencia, diferencia, confortTermico, tempM, tempA, emoji };
  };

  // -------------------------
  // Bienestar general (simple y cortito)
  // -------------------------
  const evaluarBienestarGeneral = (termico, comportamiento) => {
    const nivel = Number(comportamiento.nivelSonido) || 0;

    if (termico.urgencia === 'alta' || nivel > 90) {
      return {
        general: 'Atención',
        recomendacion: 'Confirma lectura y observa síntomas. Si sigue, consulta.',
        color: '#b71c1c',
        puntuacion: 30
      };
    }

    if (termico.urgencia === 'media' || nivel > 75) {
      return {
        general: 'Monitoreo',
        recomendacion: 'Descanso, agua y menos estímulos. Repite en 10–15 min.',
        color: '#ff5722',
        puntuacion: 55
      };
    }

    if (termico.urgencia === 'baja' || nivel > 55) {
      return {
        general: 'Leve variación',
        recomendacion: 'Mantén hidratación y revisa historial si se repite.',
        color: '#ff9800',
        puntuacion: 70
      };
    }

    return {
      general: 'Estable',
      recomendacion: 'Todo estable. Continúa con monitoreo normal.',
      color: '#4caf50',
      puntuacion: 90
    };
  };

  // -------------------------
  // Procesar datos de Firebase
  // -------------------------
  const procesarDatos = (data) => {
    if (!data) return;

    const tempMascota = data.temperatura?.mascota ?? 0;
    const tempAmbiente = data.temperatura?.ambiente ?? 0;
    const nivelSonido = data.sonido ?? 0;
    const posicion = data.posicion ?? {};

    const termico = interpretarEstadoTermico(tempMascota, tempAmbiente);
    const comportamiento = interpretarComportamiento(nivelSonido);
    const bienestar = evaluarBienestarGeneral(termico, comportamiento);

    const ubicacion = {
      latitud: Number(posicion.latitud) || 0,
      longitud: Number(posicion.longitud) || 0,
      coordenadas: (posicion.latitud && posicion.longitud)
        ? `${posicion.latitud}, ${posicion.longitud}`
        : 'GPS no disponible',
      estado: (posicion.latitud && posicion.longitud) ? 'GPS activo' : 'Sin señal'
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
      ultima_actualizacion: new Date().toLocaleString('es-BO', { hour12: false })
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
        setError('Error de conexión con Firebase');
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
  const handleShowLocation = () => navigation.navigate('CollarLocation', { ubicacion: datosCollar.ubicacion });
  const handleShowHistorial = () => navigation.navigate('CollarHistorial');

  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eef2f5' }}>
        <ActivityIndicator size="large" color="#42a8a1" />
        <Text style={{ marginTop: 15, fontSize: 16, color: '#4b5563', fontWeight: '500' }}>
          Conectando con el collar...
        </Text>
      </View>
    );
  }

  // Valores seguros para UI
  const tm = redondear(datosCollar.temperatura.mascota, 1);
  const ta = redondear(datosCollar.temperatura.ambiente, 1);
  const dif = redondear(datosCollar.temperatura.diferencia, 1);
  const ns = Number(datosCollar.comportamiento.nivelSonido) || 0;

  // Tip rápido
  const tipAmbiente = consejoAmbiente(ta);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#eef2f5' }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#42a8a1']} />}
      showsVerticalScrollIndicator={false}
    >
      <Container>
        {/* Bienestar */}
        <WellnessCard statusColor={datosCollar.bienestar.color}>
          <WellnessIndicator color={datosCollar.bienestar.color}>
            <WellnessScore>{datosCollar.bienestar.puntuacion}</WellnessScore>
            <WellnessText>Bienestar</WellnessText>
          </WellnessIndicator>
          <View style={{ flex: 1, marginLeft: 20 }}>
            <StatusTitle>{datosCollar.bienestar.general}</StatusTitle>
            <StatusDescription>{datosCollar.bienestar.recomendacion}</StatusDescription>
          </View>
        </WellnessCard>

        {/* Temperatura y Actividad */}
        <MetricsGrid>
          <MetricCard>
            <MetricTitle>Temperatura corporal</MetricTitle>
            <MetricValue color={datosCollar.temperatura.color}>
              {tm.toFixed(1)}<MetricUnit> °C</MetricUnit>
            </MetricValue>
            <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4, fontWeight: '500' }}>
              {datosCollar.temperatura.estado}
            </Text>
          </MetricCard>

          <MetricCard>
            <MetricTitle>Actividad (estimada)</MetricTitle>
            <MetricValue color={datosCollar.comportamiento.color}>
              {ns}<MetricUnit> %</MetricUnit>
            </MetricValue>
            <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4, fontWeight: '500' }}>
              {datosCollar.comportamiento.estado}
            </Text>
          </MetricCard>
        </MetricsGrid>

        {/* Ambiente y diferencia */}
        <MetricsGrid>
          <MetricCard>
            <MetricTitle>Temperatura del ambiente</MetricTitle>
            <MetricValue color="#6c757d">
              {ta.toFixed(1)}<MetricUnit> °C</MetricUnit>
            </MetricValue>
            <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>{tipAmbiente}</Text>
          </MetricCard>

          <MetricCard>
            <MetricTitle>Diferencia corporal vs ambiente</MetricTitle>
            <MetricValue color="#ff9800">
              {dif >= 0 ? `+${dif.toFixed(1)}` : dif.toFixed(1)}<MetricUnit> °C</MetricUnit>
            </MetricValue>
            <Text style={{ fontSize: 11, color: '#6c757d', marginTop: 4 }}>
              {datosCollar.temperatura.confortTermico}
            </Text>
          </MetricCard>
        </MetricsGrid>

        {/* Estado térmico */}
        <StatusCard statusColor={datosCollar.temperatura.color}>
          <StatusIcon />
          <View style={{ flex: 1 }}>
            <StatusTitle>Interpretación de temperatura</StatusTitle>
            <StatusDescription>{datosCollar.temperatura.descripcion}</StatusDescription>
            <StatusDescription style={{ fontSize: 11, color: '#6c757d' }}>
              Consejo: si algo no cuadra, repite y mira el historial.
            </StatusDescription>
          </View>
        </StatusCard>

        {/* Estado de actividad */}
        <StatusCard statusColor={datosCollar.comportamiento.color}>
          <StatusIcon />
          <View style={{ flex: 1 }}>
            <StatusTitle>Interpretación de actividad</StatusTitle>
            <StatusDescription>{datosCollar.comportamiento.descripcion}</StatusDescription>
            <StatusDescription style={{ fontSize: 11, color: '#6c757d' }}>
              {datosCollar.comportamiento.consejo}
            </StatusDescription>
          </View>
        </StatusCard>

        {/* Botones (con emojis permitidos) */}
        <ActionButtonsContainer>
          <ActionButton onPress={handleShowGraphs}>
            <StatusIcon style={{ fontSize: 15 }}>📊</StatusIcon>
            <ActionButtonText>Gráficos</ActionButtonText>
          </ActionButton>

          <ActionButton onPress={handleShowLocation}>
            <StatusIcon style={{ fontSize: 15 }}>📍</StatusIcon>
            <ActionButtonText>Ubicación GPS</ActionButtonText>
          </ActionButton>
        </ActionButtonsContainer>

        <ActionButtonsContainer>
          <ActionButton onPress={handleShowHistorial}>
            <StatusIcon style={{ fontSize: 15 }}>📈</StatusIcon>
            <ActionButtonText>Historial</ActionButtonText>
          </ActionButton>

          <ActionButton
            onPress={() => {
              Alert.alert(
                'Información del sistema',
                `Guardado automático: ${guardadoAutomaticoActivo ? 'Activo' : 'Inactivo'}\n\n` +
                  `Guardado por fecha en Firebase.\n` +
                  `Lectura en tiempo real.\n` +
                  `Última actualización: ${datosCollar.ultima_actualizacion}\n\n` +
                  `Se guarda: temperatura, actividad y GPS.\n\n` +
                  `Nota: el collar es orientativo. Para diagnóstico, veterinario.`,
                [{ text: 'Entendido', style: 'default' }]
              );
            }}
          >
            <StatusIcon style={{ fontSize: 15 }}>ℹ️</StatusIcon>
            <ActionButtonText>Info Sistema</ActionButtonText>
          </ActionButton>
        </ActionButtonsContainer>

        <LastUpdate>Última actualización: {datosCollar.ultima_actualizacion}</LastUpdate>

        {/* Bloque informativo claro */}
        <View
          style={{
            backgroundColor: '#e8f5e8',
            padding: 15,
            borderRadius: 10,
            marginTop: 15,
            borderLeftWidth: 4,
            borderLeftColor: '#28a745'
          }}
        >
          <Text style={{ fontSize: 15, color: '#155724', fontWeight: '700', marginBottom: 8 }}>
            Respaldo automático de lecturas
          </Text>
          <Text style={{ fontSize: 12, color: '#155724', lineHeight: 18 }}>
            Se guarda cada lectura por fecha (YYYY-MM-DD).{'\n'}
            Incluye temperatura, actividad y GPS.{'\n'}
            Recomendación: mira el historial si un valor se repite.
          </Text>
        </View>

        {!!error && (
          <View style={{ marginTop: 12 }}>
            <Text style={{ fontSize: 12, color: '#b71c1c' }}>
              {error}
            </Text>
          </View>
        )}
      </Container>
    </ScrollView>
  );
};

export default CollarScreen;

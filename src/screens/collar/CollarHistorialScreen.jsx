// Mobile/src/screens/CollarHistorialScreen.js
// ✅ Usa estilos de CollarStyles.js (consistente con el resto)
// ✅ Reportes centralizados aquí: (tabla) y (gráficos)
// ✅ Resumen útil
// ✅ Lista paginada con "Ver más"

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Platform,
  FlatList,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import styled from 'styled-components/native';

import HistorialService from '../../services/historialCollar';
import { generarYCompartirReporte } from '../../services/reporteCollar';

// 👇 Importa estilos generales ya existentes
import {
  Container,
  FullScreenContainer,
  LoadingText,
  InfoSection,
  SectionTitle,
  ActionButtonsContainer,
  ActionButton,
  ActionButtonText,
} from '../../styles/CollarStyles';

// --------- estilos pequeños SOLO para este screen ----------
const colors = {
  textPrimary: '#212529',
  textSecondary: '#6c757d',
  textTertiary: '#9ca3af',
  border: '#e5e7eb',
  background: '#f8f9fa',
  surface: '#ffffff',
  primary: '#42a8a1',
  softPrimary: '#e7f6f5',
  softPrimaryBorder: '#bfe8e5',
  danger: '#dc3545',
};

const Title = styled.Text`
  font-size: 20px;
  font-weight: 800;
  color: ${colors.textPrimary};
  text-align: center;
  margin-top: 45px;
  margin-bottom: 6px;
`;

const SubTitle = styled.Text`
  font-size: 14px;
  color: ${colors.textSecondary};
  text-align: center;
  margin-bottom: 14px;
  font-weight: 700;
`;

const CardHeaderRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 10px;
`;

const CardHint = styled.Text`
  font-size: 12px;
  color: ${colors.textSecondary};
`;

const ChipsRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  gap: 10px;
  margin-top: 6px;
  margin-bottom: 10px;
`;

const ChipButton = styled.TouchableOpacity`
  flex: 1;
  padding: 10px;
  border-radius: 12px;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ active }) => (active ? colors.softPrimaryBorder : colors.border)};
  background-color: ${({ active }) => (active ? colors.softPrimary : colors.background)};
`;

const ChipText = styled.Text`
  font-size: 12px;
  font-weight: 700;
  color: ${colors.textPrimary};
`;

const DateButton = styled.TouchableOpacity`
  background-color: ${colors.background};
  padding: 12px;
  border-radius: 12px;
  align-items: center;
  border: 1px solid ${colors.border};
  margin-top: 5px;
  margin-bottom: 8px;

`;

const DateButtonText = styled.Text`
  color: ${colors.textSecondary};
  font-size: 13px;
  font-weight: 600;
`;

const StatLine = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom-width: 1px;
  border-bottom-color: ${colors.border};
`;

const StatLabel = styled.Text`
  color: ${colors.textSecondary};
  font-size: 13px;
`;

const StatValue = styled.Text`
  color: ${colors.textPrimary};
  font-size: 13px;
  font-weight: 700;
`;

const ReportBtn = styled.TouchableOpacity`
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid ${colors.border};
  background-color: ${colors.background};
  align-items: center;
`;

const ReportTitle = styled.Text`
  font-size: 13px;
  font-weight: 800;
  color: ${colors.textPrimary};
`;

const ItemCard = styled.View`
  background-color: ${colors.surface};
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
  border: 1px solid ${colors.border};
  border-left-width: 5px;
  border-left-color: ${colors.primary};
  elevation: 1;
`;

const ItemTop = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
`;

const ItemTime = styled.Text`
  font-size: 12px;
  color: ${colors.textSecondary};
  font-weight: 600;
`;

const Badge = styled.View`
  padding: 6px 10px;
  border-radius: 999px;
  background-color: ${({ bg }) => bg || colors.softPrimary};
`;

const BadgeText = styled.Text`
  font-size: 11px;
  font-weight: 800;
  color: ${({ color }) => color || colors.textPrimary};
`;

const MiniGrid = styled.View`
  flex-direction: row;
  justify-content: space-between;
  gap: 10px;
`;

const MiniBox = styled.View`
  flex: 1;
  background-color: ${colors.background};
  border-radius: 10px;
  padding: 10px;
  border: 1px solid ${colors.border};
  align-items: center;
`;

const MiniValue = styled.Text`
  font-size: 14px;
  font-weight: 800;
  color: ${colors.textPrimary};
`;

const MiniLabel = styled.Text`
  margin-top: 2px;
  font-size: 11px;
  color: ${colors.textSecondary};
`;

const EmptyWrap = styled.View`
  background-color: ${colors.surface};
  border-radius: 14px;
  padding: 24px 16px;
  align-items: center;
  border: 1px dashed ${colors.border};
`;

const EmptyText = styled.Text`
  margin-top: 10px;
  font-size: 14px;
  color: ${colors.textSecondary};
  text-align: center;
  line-height: 20px;
`;

const FooterText = styled.Text`
  text-align: center;
  color: ${colors.textSecondary};
  margin-top: 10px;
  font-size: 12px;
  font-style: italic;
`;

// ------------------ Screen ------------------
const CollarHistorialScreen = () => {
  const [fechaInicio, setFechaInicio] = useState(new Date());
  const [fechaFin, setFechaFin] = useState(new Date());
  const [showInicio, setShowInicio] = useState(false);
  const [showFin, setShowFin] = useState(false);

  const [datos, setDatos] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generandoReporte, setGenerandoReporte] = useState(false);

  const [nombreMascota, setNombreMascota] = useState('Mi mascota');
  const [mascotaInfo, setMascotaInfo] = useState(null);

  const [limit, setLimit] = useState(30);
  const [quickSelected, setQuickSelected] = useState('hoy'); // visual

  const formatearFecha = useCallback(
    (f) => f.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' }),
    []
  );

  const obtenerInfoMascota = useCallback(async () => {
    try {
      const m = await HistorialService.obtenerMascotaConCollar();
      if (m) {
        setNombreMascota(m.nombre || 'Mi mascota');
        setMascotaInfo(m);
      }
    } catch (e) {
      console.log('Error obteniendo mascota:', e);
    }
  }, []);

  const buscarDatos = useCallback(
    async (mostrarLoader = false) => {
      if (mostrarLoader) setCargando(true);

      try {
        const inicioStr = fechaInicio.toISOString().split('T')[0];
        const finStr = fechaFin.toISOString().split('T')[0];

        const [registros, stats] = await Promise.all([
          HistorialService.obtenerHistorialPorFechas(inicioStr, finStr),
          HistorialService.obtenerEstadisticas(inicioStr, finStr),
        ]);

        setDatos(Array.isArray(registros) ? registros : []);
        setEstadisticas(stats || null);
        setLimit(30);
      } catch (e) {
        console.log(e);
        Alert.alert('Error', 'No se pudieron cargar los datos del historial');
      } finally {
        setCargando(false);
        setRefreshing(false);
      }
    },
    [fechaInicio, fechaFin]
  );

  useEffect(() => {
    HistorialService.limpiarCache();
    obtenerInfoMascota();
    buscarDatos(true);
  }, [obtenerInfoMascota, buscarDatos]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    obtenerInfoMascota();
    buscarDatos(false);
  }, [obtenerInfoMascota, buscarDatos]);

  const cambiarFecha = (event, selectedDate, tipo) => {
    if (Platform.OS === 'android') {
      if (tipo === 'inicio') setShowInicio(false);
      if (tipo === 'fin') setShowFin(false);
    }
    if (!selectedDate) return;

    setQuickSelected('custom');

    if (tipo === 'inicio') {
      setFechaInicio(selectedDate);
      if (selectedDate > fechaFin) setFechaFin(selectedDate);
    } else {
      setFechaFin(selectedDate);
    }
  };

  const seleccionarFechaRapida = (tipo) => {
    const hoy = new Date();
    const inicio = new Date();
    inicio.setHours(0, 0, 0, 0);
    hoy.setHours(23, 59, 59, 999);

    setQuickSelected(tipo);

    if (tipo === 'hoy') {
      setFechaInicio(inicio);
      setFechaFin(hoy);
      return;
    }
    if (tipo === 'ayer') {
      const i = new Date(inicio);
      i.setDate(i.getDate() - 1);
      const f = new Date(i);
      f.setHours(23, 59, 59, 999);
      setFechaInicio(i);
      setFechaFin(f);
      return;
    }
    if (tipo === '7') {
      const i = new Date(inicio);
      i.setDate(i.getDate() - 6);
      setFechaInicio(i);
      setFechaFin(hoy);
      return;
    }
    if (tipo === '30') {
      const i = new Date(inicio);
      i.setDate(i.getDate() - 29);
      setFechaInicio(i);
      setFechaFin(hoy);
      return;
    }
  };

  // ✅ Solo 2 reportes
  const generarReporte = async (tipo) => {
    if (!datos || datos.length === 0) {
      Alert.alert('Sin datos', 'No hay datos para generar el reporte');
      return;
    }

    setGenerandoReporte(true);
    try {
      const res = await generarYCompartirReporte({
        mascotaId: mascotaInfo?.id || 'device01',
        tipo, // "tabla" | "graficos"
        formato: 'pdf',
        rango: { inicio: fechaInicio, fin: fechaFin },
        nombreMascota,
      });

      if (res?.success) Alert.alert('Listo', res.message || 'Reporte generado');
    } catch (e) {
      Alert.alert('Error', e?.message || 'No se pudo generar el reporte');
    } finally {
      setGenerandoReporte(false);
    }
  };

  const totalRegistros = useMemo(() => {
    return estadisticas?.totalRegistros ? estadisticas.totalRegistros : (datos?.length || 0);
  }, [estadisticas, datos]);

  const visibles = useMemo(() => {
    const arr = Array.isArray(datos) ? datos : [];
    return arr.slice(0, limit);
  }, [datos, limit]);

  const badgeSonido = (sonido) => {
    const s = Number(sonido) || 0;
    if (s <= 35) return { bg: 'rgba(89,194,113,0.18)', color: '#2e7d32', text: `🔊 ${Math.round(s)}%` };
    if (s <= 75) return { bg: 'rgba(255,193,7,0.18)', color: '#b26a00', text: `🔊 ${Math.round(s)}%` };
    return { bg: 'rgba(220,53,69,0.15)', color: '#c62828', text: `🔊 ${Math.round(s)}%` };
  };

  const renderItem = ({ item }) => {
    const temp = Number(item?.temperatura?.mascota);
    const tempTxt = Number.isFinite(temp) ? temp.toFixed(1) : '—';

    const badge = badgeSonido(item?.sonido);

    const lat = Number(item?.ubicacion?.latitud);
    const lng = Number(item?.ubicacion?.longitud);
    const gpsOk = Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);

    return (
      <ItemCard>
        <ItemTop>
          <ItemTime>{item?.fecha} • {item?.hora}</ItemTime>
          <Badge bg={badge.bg}>
            <BadgeText color={badge.color}>{badge.text}</BadgeText>
          </Badge>
        </ItemTop>

        <MiniGrid>
          <MiniBox>
            <MiniValue>🌡️ {tempTxt}°C</MiniValue>
            <MiniLabel>Corporal</MiniLabel>
          </MiniBox>

          <MiniBox>
            <MiniValue>{gpsOk ? '📍 GPS' : '📍 —'}</MiniValue>
            <MiniLabel>{gpsOk ? 'Disponible' : 'Sin señal'}</MiniLabel>
          </MiniBox>

          <MiniBox>
            <MiniValue>🕒 {item?.hora || '—'}</MiniValue>
            <MiniLabel>Hora</MiniLabel>
          </MiniBox>
        </MiniGrid>
      </ItemCard>
    );
  };

  const Header = () => (
    <View>
      <SubTitle>
        {mascotaInfo?.nombre ? mascotaInfo.nombre : nombreMascota}
        {mascotaInfo?.collar_id ? ` • Collar ${mascotaInfo.collar_id}` : ''}
      </SubTitle>

      <InfoSection>
        <CardHeaderRow>
          <SectionTitle style={{ fontSize: 16, marginBottom: 0 }}>Filtrar por fecha</SectionTitle>
          <CardHint>{formatearFecha(fechaInicio)} → {formatearFecha(fechaFin)}</CardHint>
        </CardHeaderRow>

        <ChipsRow>
          <ChipButton active={quickSelected === 'hoy'} onPress={() => seleccionarFechaRapida('hoy')}>
            <ChipText>Hoy</ChipText>
          </ChipButton>
          <ChipButton active={quickSelected === 'ayer'} onPress={() => seleccionarFechaRapida('ayer')}>
            <ChipText>Ayer</ChipText>
          </ChipButton>
          <ChipButton active={quickSelected === '7'} onPress={() => seleccionarFechaRapida('7')}>
            <ChipText>7 días</ChipText>
          </ChipButton>
          <ChipButton active={quickSelected === '30'} onPress={() => seleccionarFechaRapida('30')}>
            <ChipText>30 días</ChipText>
          </ChipButton>
        </ChipsRow>

        <DateButton onPress={() => setShowInicio(true)}>
          <DateButtonText>Desde: {formatearFecha(fechaInicio)}</DateButtonText>
        </DateButton>

        <DateButton onPress={() => setShowFin(true)}>
          <DateButtonText>Hasta: {formatearFecha(fechaFin)}</DateButtonText>
        </DateButton>

        <ActionButton onPress={() => buscarDatos(true)} disabled={cargando}>
          <ActionButtonText>{cargando ? 'Buscando...' : 'Buscar'}</ActionButtonText>
        </ActionButton>
      </InfoSection>

      {totalRegistros > 0 && (
        <InfoSection>
          <CardHeaderRow>
            <SectionTitle style={{ fontSize: 16, marginBottom: 0 }}>Resumen</SectionTitle>
            <CardHint>{totalRegistros} registros</CardHint>
          </CardHeaderRow>

          {estadisticas?.temperatura && (
            <>
              <StatLine>
                <StatLabel>🌡️ Temp. promedio</StatLabel>
                <StatValue>{Number(estadisticas.temperatura.promedio || 0).toFixed(1)}°C</StatValue>
              </StatLine>

              <StatLine>
                <StatLabel>🔺 Temp. máxima</StatLabel>
                <StatValue>{Number(estadisticas.temperatura.maxima || 0).toFixed(1)}°C</StatValue>
              </StatLine>

              <StatLine style={{ borderBottomWidth: 0 }}>
                <StatLabel>🔻 Temp. mínima</StatLabel>
                <StatValue>{Number(estadisticas.temperatura.minima || 0).toFixed(1)}°C</StatValue>
              </StatLine>
            </>
          )}

          <ActionButtonsContainer style={{ marginTop: 14, marginBottom: 0 }}>
            <ReportBtn onPress={() => generarReporte('tabla')} disabled={generandoReporte}>
              <ReportTitle>{generandoReporte ? 'Generando...' : '📄 Reporte (tabla)'}</ReportTitle>
            </ReportBtn>

            <ReportBtn onPress={() => generarReporte('graficos')} disabled={generandoReporte}>
              <ReportTitle>{generandoReporte ? 'Generando...' : '📈 Reporte (gráf.)'}</ReportTitle>
            </ReportBtn>
          </ActionButtonsContainer>
        </InfoSection>
      )}

      <InfoSection>
        <CardHeaderRow>
          <SectionTitle style={{ fontSize: 16, marginBottom: 0 }}>Registros</SectionTitle>
          <CardHint>{datos?.length || 0} encontrados</CardHint>
        </CardHeaderRow>

        {!!datos?.length && datos.length > limit && (
          <Text style={{ fontSize: 12, color: colors.textSecondary }}>
            Mostrando {limit} de {datos.length}. Usa “Ver más”.
          </Text>
        )}
      </InfoSection>
    </View>
  );

  const Empty = () => (
    <EmptyWrap>
      <Text style={{ fontSize: 40 }}>📭</Text>
      <EmptyText>No hay registros en este rango. Prueba “7 días” o “30 días”.</EmptyText>
    </EmptyWrap>
  );

  const FooterList = () => {
    if (!datos || datos.length <= limit) return <View style={{ height: 10 }} />;
    return (
      <View style={{ paddingBottom: 10 }}>
        <ActionButton onPress={() => setLimit((p) => Math.min(p + 30, datos.length))}>
          <ActionButtonText>Ver más</ActionButtonText>
        </ActionButton>
        <FooterText>Mostrando {limit} de {datos.length} registros.</FooterText>
      </View>
    );
  };

  if (cargando) {
    return (
      <FullScreenContainer>
        <ActivityIndicator size="large" color={colors.primary} />
        <LoadingText>Cargando historial...</LoadingText>
      </FullScreenContainer>
    );
  }

  return (
    <Container>
      <FlatList
        data={visibles}
        renderItem={renderItem}
        keyExtractor={(item, index) => String(item?.id ?? `${item?.fecha}-${item?.hora}-${index}`)}
        ListHeaderComponent={Header}
        ListEmptyComponent={Empty}
        ListFooterComponent={FooterList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 10 }}
      />

      {showInicio && (
        <DateTimePicker
          value={fechaInicio}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          onChange={(e, d) => cambiarFecha(e, d, 'inicio')}
        />
      )}

      {showFin && (
        <DateTimePicker
          value={fechaFin}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          minimumDate={fechaInicio}
          onChange={(e, d) => cambiarFecha(e, d, 'fin')}
        />
      )}
    </Container>
  );
};

export default CollarHistorialScreen;

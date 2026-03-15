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
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';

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
const lightColors = {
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

const darkColors = {
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textTertiary: '#94a3b8',
  border: '#334155',
  background: '#0f172a',
  surface: '#1e293b',
  primary: '#42a8a1',
  softPrimary: '#162233',
  softPrimaryBorder: '#334155',
  danger: '#f87171',
};

const Title = styled.Text`
  font-size: 20px;
  font-weight: 800;
  color: ${({ isDark, colors }) => (isDark ? colors.textPrimary : colors.textPrimary)};
  text-align: center;
  margin-top: 45px;
  margin-bottom: 6px;
`;

const SubTitle = styled.Text`
  font-size: 14px;
  color: ${({ colors }) => colors.textSecondary};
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
  color: ${({ colors }) => colors.textSecondary};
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
  border: 1px solid ${({ active, colors }) => (active ? colors.softPrimaryBorder : colors.border)};
  background-color: ${({ active, colors }) => (active ? colors.softPrimary : colors.background)};
`;

const ChipText = styled.Text`
  font-size: 12px;
  font-weight: 700;
  color: ${({ colors }) => colors.textPrimary};
`;

const DateButton = styled.TouchableOpacity`
  background-color: ${({ colors }) => colors.background};
  padding: 12px;
  border-radius: 12px;
  align-items: center;
  border: 1px solid ${({ colors }) => colors.border};
  margin-top: 5px;
  margin-bottom: 8px;
`;

const DateButtonText = styled.Text`
  color: ${({ colors }) => colors.textSecondary};
  font-size: 13px;
  font-weight: 600;
`;

const StatLine = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom-width: 1px;
  border-bottom-color: ${({ colors }) => colors.border};
`;

const StatLabel = styled.Text`
  color: ${({ colors }) => colors.textSecondary};
  font-size: 13px;
`;

const StatValue = styled.Text`
  color: ${({ colors }) => colors.textPrimary};
  font-size: 13px;
  font-weight: 700;
`;

const ReportBtn = styled.TouchableOpacity`
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid ${({ colors }) => colors.border};
  background-color: ${({ colors }) => colors.background};
  align-items: center;
`;

const ReportTitle = styled.Text`
  font-size: 13px;
  font-weight: 800;
  color: ${({ colors }) => colors.textPrimary};
`;

const ItemCard = styled.View`
  background-color: ${({ colors }) => colors.surface};
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
  border: 1px solid ${({ colors }) => colors.border};
  border-left-width: 5px;
  border-left-color: ${({ colors }) => colors.primary};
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
  color: ${({ colors }) => colors.textSecondary};
  font-weight: 600;
`;

const Badge = styled.View`
  padding: 6px 10px;
  border-radius: 999px;
  background-color: ${({ bg, colors }) => bg || colors.softPrimary};
`;

const BadgeText = styled.Text`
  font-size: 11px;
  font-weight: 800;
  color: ${({ color, colors }) => color || colors.textPrimary};
`;

const MiniGrid = styled.View`
  flex-direction: row;
  justify-content: space-between;
  gap: 10px;
`;

const MiniBox = styled.View`
  flex: 1;
  background-color: ${({ colors }) => colors.background};
  border-radius: 10px;
  padding: 10px;
  border: 1px solid ${({ colors }) => colors.border};
  align-items: center;
`;

const MiniValue = styled.Text`
  font-size: 14px;
  font-weight: 800;
  color: ${({ colors }) => colors.textPrimary};
`;

const MiniLabel = styled.Text`
  margin-top: 2px;
  font-size: 11px;
  color: ${({ colors }) => colors.textSecondary};
`;

const EmptyWrap = styled.View`
  background-color: ${({ colors }) => colors.surface};
  border-radius: 14px;
  padding: 24px 16px;
  align-items: center;
  border: 1px dashed ${({ colors }) => colors.border};
`;

const EmptyText = styled.Text`
  margin-top: 10px;
  font-size: 14px;
  color: ${({ colors }) => colors.textSecondary};
  text-align: center;
  line-height: 20px;
`;

const FooterText = styled.Text`
  text-align: center;
  color: ${({ colors }) => colors.textSecondary};
  margin-top: 10px;
  font-size: 12px;
  font-style: italic;
`;

// ------------------ Screen ------------------
const CollarHistorialScreen = () => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const [fechaInicio, setFechaInicio] = useState(new Date());
  const [fechaFin, setFechaFin] = useState(new Date());
  const [showInicio, setShowInicio] = useState(false);
  const [showFin, setShowFin] = useState(false);

  const [datos, setDatos] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generandoReporte, setGenerandoReporte] = useState(false);

  const [nombreMascota, setNombreMascota] = useState(t('collarHistory.pet.default_name'));
  const [mascotaInfo, setMascotaInfo] = useState(null);

  const [limit, setLimit] = useState(30);
  const [quickSelected, setQuickSelected] = useState('hoy'); // visual

  const formatearFecha = useCallback(
    (f) =>
      f.toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'es-BO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [i18n.language]
  );

  const obtenerInfoMascota = useCallback(async () => {
    try {
      const m = await HistorialService.obtenerMascotaConCollar();
      if (m) {
        setNombreMascota(m.nombre || t('collarHistory.pet.default_name'));
        setMascotaInfo(m);
      }
    } catch (e) {
      console.log('Error obteniendo mascota:', e);
    }
  }, [t]);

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
        Alert.alert(t('common.error'), t('collarHistory.alerts.load_error'));
      } finally {
        setCargando(false);
        setRefreshing(false);
      }
    },
    [fechaInicio, fechaFin, t]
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
      Alert.alert(t('collarHistory.alerts.no_data_title'), t('collarHistory.alerts.no_data_message'));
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

      if (res?.success) Alert.alert(t('collarHistory.alerts.ready_title'), res.message || t('collarHistory.alerts.report_generated'));
    } catch (e) {
      Alert.alert(t('common.error'), e?.message || t('collarHistory.alerts.report_error'));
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
    if (s <= 35) {
      return {
        bg: 'rgba(89,194,113,0.18)',
        color: '#2e7d32',
        text: `${t('collarHistory.item.sound_badge')} ${Math.round(s)}%`,
      };
    }
    if (s <= 75) {
      return {
        bg: 'rgba(255,193,7,0.18)',
        color: '#b26a00',
        text: `${t('collarHistory.item.sound_badge')} ${Math.round(s)}%`,
      };
    }
    return {
      bg: 'rgba(220,53,69,0.15)',
      color: '#c62828',
      text: `${t('collarHistory.item.sound_badge')} ${Math.round(s)}%`,
    };
  };

  const renderItem = ({ item }) => {
    const temp = Number(item?.temperatura?.mascota);
    const tempTxt = Number.isFinite(temp) ? temp.toFixed(1) : '—';

    const badge = badgeSonido(item?.sonido);

    const lat = Number(item?.ubicacion?.latitud);
    const lng = Number(item?.ubicacion?.longitud);
    const gpsOk = Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);

    return (
      <ItemCard colors={colors}>
        <ItemTop>
          <ItemTime colors={colors}>
            {item?.fecha} • {item?.hora}
          </ItemTime>
          <Badge bg={badge.bg} colors={colors}>
            <BadgeText color={badge.color} colors={colors}>{badge.text}</BadgeText>
          </Badge>
        </ItemTop>

        <MiniGrid>
          <MiniBox colors={colors}>
            <MiniValue colors={colors}>{t('collarHistory.item.body_temperature')} {tempTxt}°C</MiniValue>
            <MiniLabel colors={colors}>{t('collarHistory.item.body')}</MiniLabel>
          </MiniBox>

          <MiniBox colors={colors}>
            <MiniValue colors={colors}>{gpsOk ? t('collarHistory.item.gps_available') : t('collarHistory.item.gps_unavailable')}</MiniValue>
            <MiniLabel colors={colors}>{gpsOk ? t('collarHistory.item.available') : t('collarHistory.item.no_signal')}</MiniLabel>
          </MiniBox>

          <MiniBox colors={colors}>
            <MiniValue colors={colors}>{t('collarHistory.item.time_badge')} {item?.hora || '—'}</MiniValue>
            <MiniLabel colors={colors}>{t('collarHistory.item.time')}</MiniLabel>
          </MiniBox>
        </MiniGrid>
      </ItemCard>
    );
  };

  const Header = () => (
    <View>
      <SubTitle colors={colors}>
        {mascotaInfo?.nombre ? mascotaInfo.nombre : nombreMascota}
        {mascotaInfo?.collar_id ? ` • ${t('collarHistory.pet.collar')} ${mascotaInfo.collar_id}` : ''}
      </SubTitle>

      <InfoSection isDark={isDark}>
        <CardHeaderRow>
          <SectionTitle isDark={isDark} style={{ fontSize: 16, marginBottom: 0 }}>
            {t('collarHistory.filters.title')}
          </SectionTitle>
          <CardHint colors={colors}>
            {formatearFecha(fechaInicio)} → {formatearFecha(fechaFin)}
          </CardHint>
        </CardHeaderRow>

        <ChipsRow>
          <ChipButton colors={colors} active={quickSelected === 'hoy'} onPress={() => seleccionarFechaRapida('hoy')}>
            <ChipText colors={colors}>{t('collarHistory.quick.today')}</ChipText>
          </ChipButton>
          <ChipButton colors={colors} active={quickSelected === 'ayer'} onPress={() => seleccionarFechaRapida('ayer')}>
            <ChipText colors={colors}>{t('collarHistory.quick.yesterday')}</ChipText>
          </ChipButton>
          <ChipButton colors={colors} active={quickSelected === '7'} onPress={() => seleccionarFechaRapida('7')}>
            <ChipText colors={colors}>{t('collarHistory.quick.seven_days')}</ChipText>
          </ChipButton>
          <ChipButton colors={colors} active={quickSelected === '30'} onPress={() => seleccionarFechaRapida('30')}>
            <ChipText colors={colors}>{t('collarHistory.quick.thirty_days')}</ChipText>
          </ChipButton>
        </ChipsRow>

        <DateButton colors={colors} onPress={() => setShowInicio(true)}>
          <DateButtonText colors={colors}>{t('collarHistory.filters.from')}: {formatearFecha(fechaInicio)}</DateButtonText>
        </DateButton>

        <DateButton colors={colors} onPress={() => setShowFin(true)}>
          <DateButtonText colors={colors}>{t('collarHistory.filters.to')}: {formatearFecha(fechaFin)}</DateButtonText>
        </DateButton>

        <ActionButton isDark={isDark} onPress={() => buscarDatos(true)} disabled={cargando}>
          <ActionButtonText>{cargando ? t('collarHistory.filters.searching') : t('collarHistory.filters.search')}</ActionButtonText>
        </ActionButton>
      </InfoSection>

      {totalRegistros > 0 && (
        <InfoSection isDark={isDark}>
          <CardHeaderRow>
            <SectionTitle isDark={isDark} style={{ fontSize: 16, marginBottom: 0 }}>
              {t('collarHistory.summary.title')}
            </SectionTitle>
            <CardHint colors={colors}>{totalRegistros} {t('collarHistory.summary.records')}</CardHint>
          </CardHeaderRow>

          {estadisticas?.temperatura && (
            <>
              <StatLine colors={colors}>
                <StatLabel colors={colors}>{t('collarHistory.summary.avg_temp')}</StatLabel>
                <StatValue colors={colors}>{Number(estadisticas.temperatura.promedio || 0).toFixed(1)}°C</StatValue>
              </StatLine>

              <StatLine colors={colors}>
                <StatLabel colors={colors}>{t('collarHistory.summary.max_temp')}</StatLabel>
                <StatValue colors={colors}>{Number(estadisticas.temperatura.maxima || 0).toFixed(1)}°C</StatValue>
              </StatLine>

              <StatLine colors={colors} style={{ borderBottomWidth: 0 }}>
                <StatLabel colors={colors}>{t('collarHistory.summary.min_temp')}</StatLabel>
                <StatValue colors={colors}>{Number(estadisticas.temperatura.minima || 0).toFixed(1)}°C</StatValue>
              </StatLine>
            </>
          )}

          <ActionButtonsContainer style={{ marginTop: 14, marginBottom: 0 }}>
            <ReportBtn colors={colors} onPress={() => generarReporte('tabla')} disabled={generandoReporte}>
              <ReportTitle colors={colors}>
                {generandoReporte ? t('collarHistory.reports.generating') : t('collarHistory.reports.table')}
              </ReportTitle>
            </ReportBtn>

            <ReportBtn colors={colors} onPress={() => generarReporte('graficos')} disabled={generandoReporte}>
              <ReportTitle colors={colors}>
                {generandoReporte ? t('collarHistory.reports.generating') : t('collarHistory.reports.charts')}
              </ReportTitle>
            </ReportBtn>
          </ActionButtonsContainer>
        </InfoSection>
      )}

      <InfoSection isDark={isDark}>
        <CardHeaderRow>
          <SectionTitle isDark={isDark} style={{ fontSize: 16, marginBottom: 0 }}>
            {t('collarHistory.records.title')}
          </SectionTitle>
          <CardHint colors={colors}>{datos?.length || 0} {t('collarHistory.records.found')}</CardHint>
        </CardHeaderRow>

        {!!datos?.length && datos.length > limit && (
          <Text style={{ fontSize: 12, color: colors.textSecondary }}>
            {t('collarHistory.records.showing_prefix')} {limit} {t('collarHistory.records.showing_middle')} {datos.length}. {t('collarHistory.records.show_more_hint')}
          </Text>
        )}
      </InfoSection>
    </View>
  );

  const Empty = () => (
    <EmptyWrap colors={colors}>
      <Text style={{ fontSize: 40 }}>📭</Text>
      <EmptyText colors={colors}>{t('collarHistory.empty')}</EmptyText>
    </EmptyWrap>
  );

  const FooterList = () => {
    if (!datos || datos.length <= limit) return <View style={{ height: 10 }} />;
    return (
      <View style={{ paddingBottom: 10 }}>
        <ActionButton isDark={isDark} onPress={() => setLimit((p) => Math.min(p + 30, datos.length))}>
          <ActionButtonText>{t('collarHistory.actions.show_more')}</ActionButtonText>
        </ActionButton>
        <FooterText colors={colors}>
          {t('collarHistory.records.showing_prefix')} {limit} {t('collarHistory.records.showing_middle')} {datos.length} {t('collarHistory.records.records_suffix')}
        </FooterText>
      </View>
    );
  };

  if (cargando) {
    return (
      <FullScreenContainer isDark={isDark}>
        <ActivityIndicator size="large" color={colors.primary} />
        <LoadingText isDark={isDark}>{t('collarHistory.loading')}</LoadingText>
      </FullScreenContainer>
    );
  }

  return (
    <Container isDark={isDark}>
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
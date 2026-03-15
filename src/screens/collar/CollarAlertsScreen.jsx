import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl } from 'react-native';
import styled from 'styled-components/native';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';
import { getCollarAlertsHistory } from '../../services/collarAlertService';

const lightColors = {
  background: '#ffffff',
  contentBackground: '#ffffff',
  textPrimary: '#333',
  textSecondary: '#555',
  muted: '#777',
  primary: '#42a8a1',
  highBg: '#ffeaea',
  mediumBg: '#fff9e6',
  highBorder: '#d32f2f',
  mediumBorder: '#ffb300',
  highText: '#d32f2f',
  mediumText: '#c67100',
};

const darkColors = {
  background: '#0f172a',
  contentBackground: '#0f172a',
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  muted: '#94a3b8',
  primary: '#42a8a1',
  highBg: '#3a1d24',
  mediumBg: '#3a3118',
  highBorder: '#ef4444',
  mediumBorder: '#f59e0b',
  highText: '#fca5a5',
  mediumText: '#fcd34d',
};

const Container = styled.ScrollView`
  flex: 1;
  background-color: ${({ colors }) => colors.background};
`;

const ContentContainer = styled.View`
  padding: 15px;
`;

const Title = styled.Text`
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 15px;
  color: ${({ colors }) => colors.textPrimary};
`;

const AlertCard = styled.View`
  background-color: ${({ severity, colors }) =>
    severity === 'alta' ? colors.highBg : colors.mediumBg};
  border-left-width: 5px;
  border-left-color: ${({ severity, colors }) =>
    severity === 'alta' ? colors.highBorder : colors.mediumBorder};
  padding: 15px;
  margin-bottom: 10px;
  border-radius: 10px;
  elevation: 2;
  shadow-opacity: 0.1;
  shadow-radius: 3px;
  shadow-color: #000;
  shadow-offset: 0px 1px;
`;

const AlertText = styled.Text`
  color: ${({ severity, colors }) =>
    severity === 'alta' ? colors.highText : colors.mediumText};
  font-weight: bold;
  font-size: 14px;
`;

const AlertInfo = styled.Text`
  font-size: 13px;
  color: ${({ colors }) => colors.textSecondary};
  margin-top: 5px;
`;

const NoAlertsContainer = styled.View`
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
`;

const NoAlertsText = styled.Text`
  text-align: center;
  color: ${({ colors }) => colors.muted};
  font-size: 16px;
`;

const NoAlertsEmoji = styled.Text`
  font-size: 40px;
  margin-bottom: 10px;
`;

const CollarAlertsScreen = () => {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAlertas = async () => {
    try {
      const data = await getCollarAlertsHistory();
      setAlertas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar alertas:', error);
      if (Platform.OS === 'web') {
        window.alert(t('collarAlerts.alerts.load_error_web'));
      } else {
        import('react-native').then(({ Alert }) => {
          Alert.alert(t('common.error'), t('collarAlerts.alerts.load_error_native'));
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAlertas();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlertas();
  };

  const formatDate = (dateValue) => {
    const date = dateValue ? new Date(dateValue) : new Date();
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString(i18n.language === 'en' ? 'en-US' : 'es-BO');
  };

  const renderEmptyComponent = () => (
    <NoAlertsContainer>
      <NoAlertsEmoji>🐶🎉</NoAlertsEmoji>
      <NoAlertsText colors={colors}>{t('collarAlerts.empty')}</NoAlertsText>
    </NoAlertsContainer>
  );

  const renderAlerta = ({ item }) => (
    <AlertCard severity={item.severity} colors={colors}>
      <AlertText severity={item.severity} colors={colors}>
        {item.mensaje}
      </AlertText>

      {typeof item.temperaturaMascota === 'number' && (
        <AlertInfo colors={colors}>
          Temp. mascota: {item.temperaturaMascota.toFixed(1)} °C
        </AlertInfo>
      )}

      {typeof item.temperaturaAmbiente === 'number' && (
        <AlertInfo colors={colors}>
          Temp. ambiente: {item.temperaturaAmbiente.toFixed(1)} °C
        </AlertInfo>
      )}

      {typeof item.nivelSonido === 'number' && (
        <AlertInfo colors={colors}>
          Actividad / sonido: {item.nivelSonido} %
        </AlertInfo>
      )}

      <AlertInfo colors={colors}>
        {t('collarAlerts.labels.date')} {formatDate(item.timestamp)}
      </AlertInfo>
    </AlertCard>
  );

  if (loading) {
    return (
      <Container colors={colors}>
        <ContentContainer>
          <ActivityIndicator size="large" color={colors.primary} />
        </ContentContainer>
      </Container>
    );
  }

  return (
    <Container
      colors={colors}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      <ContentContainer>
        {alertas.length === 0 ? (
          renderEmptyComponent()
        ) : (
          <FlatList
            data={alertas}
            keyExtractor={(item) => item.id}
            renderItem={renderAlerta}
            scrollEnabled={false}
          />
        )}
      </ContentContainer>
    </Container>
  );
};

export default CollarAlertsScreen;
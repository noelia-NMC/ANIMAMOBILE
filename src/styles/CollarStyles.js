import styled from 'styled-components/native';

// Paleta base para elementos neutros y de la aplicación
const lightColors = {
  background: '#f8f9fa',
  surface: '#ffffff',
  textPrimary: '#212529',
  textSecondary: '#6c757d',
  textTertiary: '#9ca3af',
  border: '#e5e7eb',
  primaryAction: '#42a8a1',
  softPrimary: '#e7f6f5',
  softPrimaryBorder: '#bfe8e5',
  darkPrimary: '#1f6f6a',
};

const darkColors = {
  background: '#0f172a',
  surface: '#1e293b',
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textTertiary: '#94a3b8',
  border: '#334155',
  primaryAction: '#42a8a1',
  softPrimary: '#162233',
  softPrimaryBorder: '#334155',
  darkPrimary: '#f1f5f9',
};

const getColors = (isDark) => (isDark ? darkColors : lightColors);

// --- CONTENEDORES PRINCIPALES Y DE ESTADO ---
export const Container = styled.View`
  flex: 1;
  background-color: ${({ isDark }) => getColors(isDark).background};
  padding: 20px;
  padding-bottom: 40px;
`;

export const FullScreenContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ isDark }) => getColors(isDark).background};
  padding: 20px;
`;

export const LoadingText = styled.Text`
  margin-top: 15px;
  font-size: 16px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  font-weight: 500;
`;

export const ErrorTitle = styled.Text`
  font-size: 18px;
  color: #dc3545;
  margin-bottom: 10px;
  font-weight: 600;
`;

export const ErrorMessage = styled.Text`
  font-size: 14px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  text-align: center;
`;

// --- TARJETA DE BIENESTAR PRINCIPAL (CollarScreen) ---
export const WellnessCard = styled.View`
  background-color: ${({ isDark }) => getColors(isDark).surface};
  margin-bottom: 20px;
  border-radius: 16px;
  padding: 20px;
  flex-direction: row;
  align-items: center;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
  border-left-width: 6px;
  border-left-color: ${({ statusColor, isDark }) => statusColor || getColors(isDark).textTertiary};
  elevation: 2;
`;

export const WellnessIndicator = styled.View`
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background-color: ${({ color, isDark }) => color || getColors(isDark).textTertiary};
  justify-content: center;
  align-items: center;
`;

export const WellnessScore = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${({ isDark }) => getColors(isDark).surface};
`;

export const WellnessText = styled.Text`
  font-size: 10px;
  color: ${({ isDark }) => getColors(isDark).surface};
  opacity: 0.9;
  margin-top: 2px;
`;

// --- GRID Y TARJETAS DE MÉTRICAS (CollarScreen) ---
export const MetricsGrid = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 16px;
`;

export const MetricCard = styled.View`
  background-color: ${({ isDark }) => getColors(isDark).surface};
  flex: 1;
  border-radius: 12px;
  padding: 16px;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
  min-height: 90px;
  elevation: 1;
`;

export const MetricTitle = styled.Text`
  font-size: 12px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  font-weight: 600;
  margin-bottom: 8px;
  text-align: center;
`;

export const MetricValue = styled.Text`
  font-size: 17px;
  font-weight: bold;
  color: ${({ color, isDark }) => color || getColors(isDark).textPrimary};
  text-align: center;
`;

export const MetricUnit = styled.Text`
  font-size: 14px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  font-weight: 500;
`;

// --- TARJETA DE ESTADO (CollarScreen) ---
export const StatusCard = styled.View`
  background-color: ${({ isDark }) => getColors(isDark).surface};
  margin-bottom: 16px;
  border-radius: 12px;
  padding: 16px;
  flex-direction: row;
  align-items: center;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
  border-left-width: 5px;
  border-left-color: ${({ statusColor, isDark }) => statusColor || getColors(isDark).textTertiary};
  elevation: 1;
`;

export const StatusIcon = styled.Text`
  font-size: ${({ size }) => size || '20px'};
  margin-right: 12px;
`;

export const StatusTitle = styled.Text`
  font-size: 16px;
  font-weight: 600;
  color: ${({ isDark }) => getColors(isDark).textPrimary};
  margin-bottom: 4px;
`;

export const StatusDescription = styled.Text`
  font-size: 13px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  line-height: 18px;
`;

// --- BOTONES DE ACCIÓN (CollarScreen) ---
export const ActionButtonsContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-top: 5px;
  margin-bottom: 12px;
  gap: 12px;
`;

export const ActionButton = styled.TouchableOpacity`
  background-color: ${({ isDark }) => getColors(isDark).primaryAction};
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  elevation: 2;
`;

export const ActionButtonText = styled.Text`
  color: ${({ isDark }) => getColors(isDark).surface};
  font-size: 14px;
  font-weight: 600;
`;

// --- SECCIONES DE INFORMACIÓN Y TEXTOS GENERALES ---
export const InfoSection = styled.View`
  background-color: ${({ isDark }) => getColors(isDark).surface};
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
  elevation: 1;
`;

export const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: 800;
  color: ${({ isDark }) => getColors(isDark).darkPrimary};
  margin-bottom: 10px;
`;

export const LastUpdate = styled.Text`
  font-size: 11px;
  color: ${({ isDark }) => getColors(isDark).textTertiary};
  text-align: center;
  margin-top: 10px;
  font-style: italic;
`;

// --- ESTILOS PARA GRÁFICOS (CollarGraphsScreen) ---
export const ChartContainer = styled(InfoSection)`
  background-color: ${({ isDark }) => getColors(isDark).softPrimary};
  border-color: ${({ isDark }) => getColors(isDark).softPrimaryBorder};
  padding-bottom: 18px;
`;

export const ChartTitle = styled.Text`
  font-size: 15px;
  font-weight: 800;
  color: ${({ isDark }) => getColors(isDark).textPrimary};
  margin-bottom: 10px;
`;

export const ChartStatsContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 15px;
  padding: 0 15px;
`;

export const ChartStatText = styled.Text`
  font-size: 12px;
  font-weight: 600;
  color: ${({ color, isDark }) => color || getColors(isDark).textSecondary};
`;

export const CenteredMessage = styled.Text`
  text-align: center;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  padding: 30px;
  font-size: 14px;
`;

// Gráfico de Barras
export const SimpleChart = styled.View`
  flex-direction: row;
  justify-content: space-around;
  align-items: flex-end;
  height: 150px;
  padding: 0 10px;
`;

export const ChartBarContainer = styled.View`
  align-items: center;
  flex: 1;
`;

export const ChartBar = styled.View`
  width: 70%;
  max-width: 30px;
  background-color: ${({ color, isDark }) => color || getColors(isDark).primaryAction};
  height: ${({ height }) => height || 10}px;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
`;

export const ChartLabel = styled.Text`
  font-size: 10px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  margin-top: 6px;
`;

export const ChartValue = styled.Text`
  font-size: 11px;
  font-weight: 600;
  color: ${({ isDark }) => getColors(isDark).textPrimary};
  margin-top: 2px;
`;

// Gráfico de Líneas
export const LineChart = styled.View`
  height: 150px;
  position: relative;
  border-bottom-width: 1px;
  border-bottom-color: ${({ isDark }) => getColors(isDark).border};
  margin: 0 15px;
`;

export const LinePoint = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ color, isDark }) => color || getColors(isDark).primaryAction};
  position: absolute;
  transform: translateX(-4px) translateY(4px);
`;

export const LineChartLabelsContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding: 0 15px;
  margin-top: 10px;
`;

// --- TARJETAS DE ESTADÍSTICAS (CollarGraphsScreen) ---
export const StatsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 15px;
`;

export const StatCard = styled.View`
  width: 48%;
  background-color: ${({ isDark }) => getColors(isDark).surface};
  padding: 15px;
  border-radius: 12px;
  align-items: center;
  margin-bottom: 10px;
  elevation: 2;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
`;

export const StatValue = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${({ color, isDark }) => color || getColors(isDark).textPrimary};
`;

export const StatLabel = styled.Text`
  font-size: 12px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  text-align: center;
  margin-top: 4px;
`;

// --- ESTILOS PARA HISTORIAL (CollarGraphsScreen) ---
export const HistoryContainer = styled(InfoSection)`
  margin-top: 20px;
  max-height: 350px;
`;

export const HistoryScrollView = styled.ScrollView`
  max-height: 280px;
`;

export const HistoryItem = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding: 12px 5px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ isDark }) => getColors(isDark).border};
`;

export const HistoryItemSection = styled.View`
  flex: ${({ flex }) => flex || 1};
  justify-content: center;
`;

export const HistoryTime = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${({ isDark }) => getColors(isDark).textPrimary};
`;

export const HistoryTimestamp = styled.Text`
  font-size: 11px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
`;

export const HistoryData = styled.Text`
  font-size: 13px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  line-height: 18px;
`;

// --- TARJETAS DE COORDENADAS (Latitud/Longitud) ---
export const CoordinateGrid = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-top: 15px;
  gap: 16px;
`;

export const CoordinateCard = styled.View`
  flex: 1;
  background-color: ${({ isDark }) => getColors(isDark).background};
  padding: 12px;
  border-radius: 8px;
  align-items: center;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
`;

export const CoordinateLabel = styled.Text`
  font-size: 12px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  font-weight: 500;
  margin-bottom: 4px;
`;

export const CoordinateValue = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${({ isDark }) => getColors(isDark).textPrimary};
`;

export const MetricSubText = styled.Text`
  font-size: 11px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  margin-top: 4px;
  text-align: center;
`;

// --- MAPA ---
export const MapContainer = styled.View`
  height: 350px;
  margin-bottom: 20px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid ${({ isDark }) => getColors(isDark).border};
  elevation: 2;
`;

// --- SECCIÓN DE INFORMACIÓN TÉCNICA ---
export const InfoDetailCard = styled.View`
  background-color: ${({ isDark }) => getColors(isDark).background};
  padding: 15px;
  border-radius: 12px;
  margin-top: 5px;
`;

export const InfoDetailItem = styled.View`
  margin-bottom: 12px;
`;

export const InfoDetailTitle = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${({ isDark }) => getColors(isDark).textPrimary};
  margin-bottom: 4px;
`;

export const InfoDetailText = styled.Text`
  font-size: 13px;
  color: ${({ isDark }) => getColors(isDark).textSecondary};
  line-height: 18px;
`;
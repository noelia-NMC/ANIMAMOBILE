import styled from 'styled-components/native';
import MapView from 'react-native-maps';
import { Platform, Dimensions, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const getStatusBarHeight = () => {
  if (Platform.OS === 'android') return StatusBar.currentHeight || 24;
  return screenHeight > 800 ? 44 : 20;
};

const colors = {
  primary: '#3a9e97',
  primaryDark: '#2a7870',
  primaryLight: '#e8f6f5',
  secondary: '#52b8b1',
  background: '#f2f5f7',
  surface: '#ffffff',
  surfaceSecondary: '#f7f9fb',
  surfaceTertiary: '#eef1f4',
  textPrimary: '#18222e',
  textSecondary: '#52606e',
  textTertiary: '#9aa3ae',
  border: '#e2e7ec',
  borderLight: '#edf0f3',
  error: '#e53e3e',
  errorLight: '#fff5f5',
  success: '#0e9f6e',
  successLight: '#f0fdf9',
  warning: '#d97706',
  warningLight: '#fffbeb',
};

/* ─── Layout base ────────────────────────────────────────────── */

export const Container = styled.View`
  flex: 1;
  background-color: ${colors.background};
`;

export const Header = styled(LinearGradient).attrs({
  colors: [colors.primary, colors.secondary],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
})`
  padding-horizontal: 18px;
  padding-bottom: 18px;
  padding-top: ${getStatusBarHeight() + 12}px;
  border-bottom-left-radius: 22px;
  border-bottom-right-radius: 22px;
  min-height: ${getStatusBarHeight() + 84}px;
`;

export const HeaderContent = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: 10px;
`;

export const BackButton = styled.TouchableOpacity`
  width: 38px;
  height: 38px;
  border-radius: 19px;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
  background-color: rgba(255, 255, 255, 0.18);
`;

export const HeaderTitleContainer = styled.View`
  flex: 1;
`;

export const HeaderTitle = styled.Text`
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
  line-height: 27px;
  letter-spacing: -0.3px;
`;

export const HeaderSubtitle = styled.Text`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  line-height: 17px;
  margin-top: 2px;
`;

export const ContentContainer = styled.View`
  flex: 1;
  padding: 14px 14px 24px 14px;
`;

/* ─── Tab navigation ─────────────────────────────────────────── */

export const MiniNavContainer = styled.View`
  flex-direction: row;
  background-color: ${colors.surface};
  margin: 14px 14px 10px 14px;
  border-radius: 16px;
  padding: 4px;
  border-width: 1px;
  border-color: ${colors.borderLight};
  shadow-color: #000;
  shadow-offset: 0px 1px;
  shadow-opacity: 0.04;
  shadow-radius: 4px;
  elevation: 1;
`;

export const MiniNavButton = styled.TouchableOpacity`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  border-radius: 12px;
  background-color: ${props => (props.active ? colors.primary : 'transparent')};
  min-height: 48px;
`;

export const MiniNavText = styled.Text`
  font-size: 10px;
  font-weight: ${props => (props.active ? '700' : '600')};
  color: ${props => (props.active ? '#ffffff' : colors.textTertiary)};
  margin-top: 3px;
  text-align: center;
  line-height: 13px;
`;

export const MiniNavIndicator = styled.View`
  border-radius: 8px;
  min-width: 14px;
  height: 14px;
  align-items: center;
  justify-content: center;
  padding-horizontal: 3px;
  position: absolute;
  top: 6px;
  right: 6px;
`;

/* ─── Map ────────────────────────────────────────────────────── */

export const MapContainer = styled.View`
  flex: 1;
  margin: 6px 12px;
  border-radius: 18px;
  overflow: hidden;
  border-width: 1px;
  border-color: ${colors.borderLight};
  min-height: 300px;
  background-color: ${colors.surfaceSecondary};
`;

export const StyledMap = styled(MapView)`
  flex: 1;
`;

/* ─── Bottom sheet ───────────────────────────────────────────── */

export const BottomSheet = styled.View`
  background-color: ${colors.surface};
  border-top-left-radius: 26px;
  border-top-right-radius: 26px;
  padding: 16px 14px 10px 14px;
  min-height: 220px;
  max-height: ${screenHeight * 0.40}px;
  border-top-width: 1px;
  border-top-color: ${colors.borderLight};
  shadow-color: #000;
  shadow-offset: 0px -2px;
  shadow-opacity: 0.05;
  shadow-radius: 8px;
  elevation: 3;
`;

export const SheetHandle = styled.View`
  width: 36px;
  height: 4px;
  background-color: ${colors.border};
  border-radius: 2px;
  align-self: center;
  margin-bottom: 14px;
`;

export const SheetTitle = styled.Text`
  font-size: 15px;
  font-weight: 800;
  color: ${colors.textPrimary};
  line-height: 21px;
  letter-spacing: -0.2px;
`;

/* ─── Modal overlay ──────────────────────────────────────────── */

export const ModalOverlay = styled.TouchableOpacity.attrs({
  activeOpacity: 1,
})`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.55);
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px 16px;
`;

/* ─── Floating card — estructura fija con scroll interno ─────── */

export const FloatingCard = styled.View`
  background-color: ${colors.surface};
  border-radius: 24px;
  width: 100%;
  max-width: 400px;
  max-height: ${screenHeight * 0.82}px;
  align-self: center;
  border-width: 1px;
  border-color: ${colors.borderLight};
  shadow-color: #000;
  shadow-offset: 0px 6px;
  shadow-opacity: 0.12;
  shadow-radius: 20px;
  elevation: 8;
  overflow: hidden;
`;

/* Zona fija superior del modal (avatar + nombre + chip) */
export const ModalHeader = styled.View`
  align-items: center;
  padding: 20px 18px 14px 18px;
  border-bottom-width: 1px;
  border-bottom-color: ${colors.borderLight};
  background-color: ${colors.surface};
`;

/* Zona scrollable del modal */
export const ModalScrollArea = styled.ScrollView.attrs({
  showsVerticalScrollIndicator: false,
  nestedScrollEnabled: true,
  bounces: false,
})`
  flex-shrink: 1;
  padding: 0px 18px;
  max-height: ${screenHeight * 0.38}px;
`;

/* Zona fija inferior del modal (botones de acción) */
export const ModalFooter = styled.View`
  padding: 12px 18px 16px 18px;
  border-top-width: 1px;
  border-top-color: ${colors.borderLight};
  background-color: ${colors.surface};
  gap: 8px;
`;

export const CloseModalButton = styled.TouchableOpacity`
  position: absolute;
  top: 14px;
  right: 14px;
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background-color: ${colors.surfaceTertiary};
  justify-content: center;
  align-items: center;
  z-index: 10;
`;

/* ─── Animal avatar ──────────────────────────────────────────── */

export const AnimalAvatar = styled.View`
  width: ${props => (props.small ? '40px' : '64px')};
  height: ${props => (props.small ? '40px' : '64px')};
  background-color: ${colors.primaryLight};
  border-radius: ${props => (props.small ? '20px' : '32px')};
  align-items: center;
  justify-content: center;
  margin-bottom: ${props => (props.small ? '0' : '10px')};
  margin-right: ${props => (props.small ? '12px' : '0')};
  align-self: ${props => (props.small ? 'flex-start' : 'center')};
`;

export const AnimalInitial = styled.Text`
  font-size: ${props => (props.small ? '20px' : '28px')};
  font-weight: bold;
`;

/* ─── Card content ───────────────────────────────────────────── */

export const CardContent = styled.View`
  flex: 1;
  flex-direction: column;
  align-items: stretch;
`;

export const AnimalName = styled.Text`
  font-size: 17px;
  font-weight: 800;
  color: ${colors.textPrimary};
  margin-bottom: 8px;
  text-align: center;
  line-height: 23px;
  letter-spacing: -0.2px;
  padding-horizontal: 32px;
`;

export const StatusChip = styled.View`
  background-color: ${props => {
    switch (props.estado) {
      case 'pendiente': return colors.error;
      case 'en_proceso':
      case 'asignado': return colors.warning;
      case 'finalizado':
      case 'resuelto': return colors.success;
      default: return colors.primary;
    }
  }};
  padding: ${props => (props.small ? '3px 8px' : '5px 14px')};
  border-radius: 20px;
  align-self: ${props => (props.small ? 'flex-end' : 'center')};
`;

export const StatusText = styled.Text`
  color: #ffffff;
  font-size: ${props => (props.small ? '9px' : '11px')};
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
`;

export const DescriptionText = styled.Text`
  font-size: 13px;
  color: ${colors.textSecondary};
  line-height: 20px;
  text-align: center;
  margin-top: 12px;
  margin-bottom: 4px;
`;

export const CardDescription = styled.Text`
  font-size: 13px;
  color: ${colors.textSecondary};
  line-height: 18px;
  margin-bottom: 10px;
`;

export const InfoRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 8px;
  width: 100%;
`;

export const InfoIcon = styled.Text`
  font-size: 13px;
  margin-right: 8px;
  width: 18px;
  text-align: center;
  margin-top: 2px;
`;

export const InfoText = styled.Text`
  font-size: 13px;
  color: ${colors.textSecondary};
  font-weight: 500;
  flex: 1;
  line-height: 19px;
`;

/* ─── Sección de info dentro del scroll del modal ────────────── */

export const InfoSection = styled.View`
  padding-top: 12px;
  padding-bottom: 4px;
`;

/* ─── Action buttons ─────────────────────────────────────────── */

export const ActionButtons = styled.View`
  flex-direction: row;
  gap: 10px;
  width: 100%;
`;

export const HelpButton = styled.TouchableOpacity`
  flex: 2;
  background-color: ${colors.primary};
  padding: 13px;
  border-radius: 13px;
  align-items: center;
  justify-content: center;
  min-height: 48px;
`;

export const CancelButton = styled.TouchableOpacity`
  flex: 1;
  background-color: ${colors.surfaceSecondary};
  padding: 13px;
  border-radius: 13px;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border-width: 1px;
  border-color: ${colors.border};
`;

export const ContactButtons = styled.View`
  flex-direction: row;
  gap: 10px;
  width: 100%;
`;

export const ButtonText = styled.Text`
  font-weight: 700;
  font-size: 13px;
  text-align: center;
  line-height: 18px;
  color: ${props => (props.primary ? colors.surface : colors.textPrimary)};
`;

/* ─── Rescue list & cards ────────────────────────────────────── */

export const RescatesList = styled.View`
  flex: 1;
  min-height: 1px;
`;

export const RescateCard = styled.TouchableOpacity`
  background-color: ${colors.surface};
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 10px;
  width: ${screenWidth - 28}px;
  align-self: center;
  border-width: 1px;
  border-color: ${colors.borderLight};
  shadow-color: #000;
  shadow-offset: 0px 1px;
  shadow-opacity: 0.04;
  shadow-radius: 6px;
  elevation: 1;
  min-height: 100px;
`;

export const CardHeader = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 10px;
`;

export const CardTitle = styled.Text`
  font-size: 14px;
  font-weight: 700;
  color: ${colors.textPrimary};
  flex: 1;
  line-height: 19px;
  margin-right: 8px;
  letter-spacing: -0.1px;
`;

export const CardFooter = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top-width: 1px;
  border-top-color: ${colors.borderLight};
  margin-top: 8px;
`;

export const TimeText = styled.Text`
  font-size: 11px;
  color: ${colors.textTertiary};
  font-weight: 500;
`;

export const DistanceText = styled.Text`
  font-size: 11px;
  color: ${colors.primary};
  font-weight: 700;
`;

/* ─── Photo ──────────────────────────────────────────────────── */

export const PhotoContainer = styled.View`
  margin: 10px 0;
  border-radius: 12px;
  overflow: hidden;
`;

export const PhotoPreview = styled.Image`
  width: 100%;
  height: 150px;
  border-radius: 12px;
  margin-bottom: 10px;
  background-color: ${colors.surfaceSecondary};
`;

/* ─── Comment block ──────────────────────────────────────────── */

export const CommentContainer = styled.View`
  background-color: ${colors.primaryLight};
  padding: 13px 14px;
  border-radius: 12px;
  margin: 10px 0;
  border-left-width: 3px;
  border-left-color: ${colors.primary};
`;

export const CommentText = styled.Text`
  font-size: 13px;
  color: ${colors.textSecondary};
  font-style: italic;
  line-height: 20px;
  margin-top: 3px;
`;

/* ─── In-progress actions ────────────────────────────────────── */

export const ActionContainer = styled.View`
  flex-direction: row;
  margin-top: 6px;
  gap: 10px;
`;

export const ActionButton = styled.TouchableOpacity`
  flex: 1;
  background-color: ${colors.primary};
  padding: 13px;
  border-radius: 13px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  opacity: ${props => (props.disabled ? 0.5 : 1)};
  min-height: 46px;
`;

export const ActionButtonText = styled.Text`
  color: #ffffff;
  font-weight: 700;
  font-size: 13px;
  margin-left: 6px;
`;

export const FinalizarButton = styled.TouchableOpacity`
  flex: 1;
  background-color: ${props => (props.hasPhoto ? colors.success : colors.textTertiary)};
  padding: 13px;
  border-radius: 13px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  min-height: 46px;
`;

export const FinalizarButtonText = styled.Text`
  color: #ffffff;
  font-weight: 700;
  font-size: 13px;
  margin-left: 6px;
`;

export const ProgressContainer = styled.View`
  padding: 10px 14px;
  background-color: ${colors.surfaceSecondary};
  border-radius: 11px;
  margin-top: 10px;
  align-items: center;
  border-width: 1px;
  border-color: ${colors.borderLight};
`;

export const ProgressText = styled.Text`
  font-size: 12px;
  color: ${colors.textSecondary};
  font-weight: 600;
  text-align: center;
`;

export const SuccessContainer = styled.View`
  align-items: center;
  margin-top: 10px;
  padding: 14px;
  background-color: ${colors.successLight};
  border-radius: 12px;
  border-width: 1px;
  border-color: rgba(14, 159, 110, 0.12);
`;

export const SuccessIcon = styled.Text`
  font-size: 26px;
`;

export const SuccessText = styled.Text`
  font-size: 12px;
  color: ${colors.success};
  font-weight: 700;
  text-align: center;
  margin-top: 4px;
`;

export const DurationText = styled.Text`
  color: ${colors.primary};
  font-weight: 700;
`;

/* ─── Stats bar ──────────────────────────────────────────────── */

export const StatsContainer = styled.View`
  flex-direction: row;
  background-color: ${colors.surface};
  margin-bottom: 10px;
  border-radius: 16px;
  padding: 12px 8px;
  border-width: 1px;
  border-color: ${colors.borderLight};
  shadow-color: #000;
  shadow-offset: 0px 1px;
  shadow-opacity: 0.04;
  shadow-radius: 4px;
  elevation: 1;
`;

export const StatItem = styled.TouchableOpacity`
  flex: 1;
  align-items: center;
  padding: 4px;
`;

export const StatNumber = styled.Text`
  font-size: 20px;
  font-weight: 800;
  color: ${colors.primary};
  margin-bottom: 3px;
  letter-spacing: -0.5px;
`;

export const StatLabel = styled.Text`
  font-size: 10px;
  color: ${colors.textTertiary};
  text-align: center;
  font-weight: 600;
  line-height: 13px;
`;

/* ─── Empty states ───────────────────────────────────────────── */

export const EmptyState = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  min-height: 200px;
`;

export const EmptyIcon = styled.Text`
  font-size: 46px;
  margin-bottom: 16px;
  opacity: 0.6;
`;

export const EmptyTitle = styled.Text`
  font-size: 17px;
  font-weight: 800;
  color: ${colors.textPrimary};
  text-align: center;
  margin-bottom: 8px;
  line-height: 23px;
  letter-spacing: -0.2px;
`;

export const EmptySubtitle = styled.Text`
  font-size: 14px;
  color: ${colors.textTertiary};
  text-align: center;
  line-height: 20px;
  font-weight: 500;
  max-width: 260px;
`;

/* ─── Loading ────────────────────────────────────────────────── */

export const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 48px 24px;
`;

export const LoadingText = styled.Text`
  margin-top: 14px;
  font-size: 14px;
  color: ${colors.textSecondary};
  text-align: center;
  font-weight: 600;
  line-height: 20px;
`;

/* ─── Transport modes ────────────────────────────────────────── */

export const TransportModes = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin: 10px 0 6px 0;
  gap: 6px;
`;

export const TransportBtn = styled.TouchableOpacity`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 9px 4px;
  border-radius: 11px;
  background-color: ${props => (props.selected ? props.color : colors.surfaceSecondary)};
  gap: 4px;
  opacity: ${props => (props.disabled ? 0.4 : 1)};
  min-height: 40px;
  border-width: 1px;
  border-color: ${props => (props.selected ? 'transparent' : colors.borderLight)};
`;

export const TransportText = styled.Text`
  font-size: 10px;
  font-weight: 700;
  color: ${props => (props.selected ? '#ffffff' : colors.textSecondary)};
`;

export const RouteInfoContainer = styled.View`
  background-color: #eff6ff;
  padding: 10px 14px;
  border-radius: 12px;
  margin: 10px 0 6px 0;
  border-left-width: 3px;
  border-left-color: #3b82f6;
`;

export const RouteInfoText = styled.Text`
  font-size: 13px;
  font-weight: 700;
  color: #1d4ed8;
  text-align: center;
`;

export const LoadingRouteContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 10px;
  gap: 8px;
`;

/* ─── Navigation controls ────────────────────────────────────── */

export const NavigationControls = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
`;

export const NavigationButton = styled.TouchableOpacity`
  padding: 7px 10px;
  border-radius: 10px;
  background-color: ${colors.surfaceSecondary};
  border-width: 1px;
  border-color: ${colors.border};
`;

export { colors };
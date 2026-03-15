import styled from 'styled-components/native';
import MapView from 'react-native-maps';
import { Platform, Dimensions, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const getStatusBarHeight = () => {
  if (Platform.OS === 'android') return StatusBar.currentHeight || 24;
  return screenHeight > 800 ? 44 : 20;
};

const lightColors = {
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

const darkColors = {
  primary: '#3a9e97',
  primaryDark: '#2a7870',
  primaryLight: '#0f2f2d',
  secondary: '#52b8b1',
  background: '#0f172a',
  surface: '#1e293b',
  surfaceSecondary: '#111827',
  surfaceTertiary: '#273449',
  textPrimary: '#f1f5f9',
  textSecondary: '#cbd5e1',
  textTertiary: '#94a3b8',
  border: '#334155',
  borderLight: '#1e293b',
  error: '#ef4444',
  errorLight: '#3f1d1d',
  success: '#10b981',
  successLight: '#052e25',
  warning: '#f59e0b',
  warningLight: '#3b2a0b',
};

const getColors = (dark) => (dark ? darkColors : lightColors);

export const colors = lightColors;

/* Layout base */

export const Container = styled.View`
  flex: 1;
  background-color: ${({ dark }) => getColors(dark).background};
`;

export const Header = styled(LinearGradient).attrs(({ dark }) => ({
  colors: dark ? ['#0f766e', '#155e75'] : [lightColors.primary, lightColors.secondary],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
}))`
  padding-horizontal: 20px;
  padding-bottom: 18px;
  padding-top: ${getStatusBarHeight() + 12}px;
  border-bottom-left-radius: 24px;
  border-bottom-right-radius: 24px;
  min-height: ${getStatusBarHeight() + 92}px;
`;

export const HeaderContent = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  margin-top: 8px;
`;

export const BackButton = styled.TouchableOpacity`
  width: 44px;
  height: 44px;
  border-radius: 22px;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
`;

export const HeaderTitleContainer = styled.View`
  flex: 1;
  justify-content: center;
`;

export const HeaderTitle = styled.Text`
  font-size: 23px;
  font-weight: 800;
  color: #ffffff;
  margin-bottom: 4px;
  line-height: 30px;
`;

export const HeaderSubtitle = styled.Text`
  font-size: 13px;
  color: rgba(255, 255, 255, 0.88);
  font-weight: 500;
  line-height: 18px;
`;

export const ContentContainer = styled.View`
  flex: 1;
  padding: 14px 14px 24px 14px;
`;

/* Tabs */

export const MiniNavContainer = styled.View`
  flex-direction: row;
  background-color: ${({ dark }) => getColors(dark).surface};
  margin: 14px 14px 10px 14px;
  border-radius: 16px;
  padding: 4px;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).borderLight};
  shadow-color: #000;
  shadow-offset: 0px 1px;
  shadow-opacity: ${({ dark }) => (dark ? 0 : 0.04)};
  shadow-radius: 4px;
  elevation: ${({ dark }) => (dark ? 0 : 1)};
`;

export const MiniNavButton = styled.TouchableOpacity`
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  border-radius: 12px;
  background-color: ${({ active, dark }) =>
    active ? getColors(dark).primary : 'transparent'};
  min-height: 48px;
`;

export const MiniNavText = styled.Text`
  font-size: 10px;
  font-weight: ${({ active }) => (active ? '700' : '600')};
  color: ${({ active, dark }) =>
    active ? '#ffffff' : getColors(dark).textTertiary};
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

/* Map */

export const MapContainer = styled.View`
  flex: 1;
  margin: 6px 12px;
  border-radius: 18px;
  overflow: hidden;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).borderLight};
  min-height: 300px;
  background-color: ${({ dark }) => getColors(dark).surfaceSecondary};
`;

export const StyledMap = styled(MapView)`
  flex: 1;
`;

/* Bottom sheet */

export const BottomSheet = styled.View`
  background-color: ${({ dark }) => getColors(dark).surface};
  border-top-left-radius: 22px;
  border-top-right-radius: 22px;
  padding: 14px 14px 12px 14px;
  min-height: 80px;
  border-top-width: 1px;
  border-top-color: ${({ dark }) => getColors(dark).borderLight};
  shadow-color: #000;
  shadow-offset: 0px -2px;
  shadow-opacity: ${({ dark }) => (dark ? 0 : 0.05)};
  shadow-radius: 8px;
  elevation: ${({ dark }) => (dark ? 0 : 3)};
`;

export const SheetHandle = styled.View`
  width: 36px;
  height: 4px;
  background-color: ${({ dark }) => getColors(dark).border};
  border-radius: 2px;
  align-self: center;
  margin-bottom: 10px;
`;

export const SheetTitle = styled.Text`
  font-size: 15px;
  font-weight: 800;
  color: ${({ dark }) => getColors(dark).textPrimary};
  line-height: 21px;
  letter-spacing: -0.2px;
`;

/* Modal */

export const ModalCenteredView = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 18px 14px;
`;

export const ModalBackdrop = styled.Pressable`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.55);
`;

export const FloatingCard = styled.View`
  background-color: ${({ dark }) => getColors(dark).surface};
  border-radius: 22px;
  width: 100%;
  max-width: 370px;
  height: ${screenHeight * 0.6}px;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).borderLight};
  shadow-color: #000;
  shadow-offset: 0px 6px;
  shadow-opacity: ${({ dark }) => (dark ? 0 : 0.13)};
  shadow-radius: 20px;
  elevation: ${({ dark }) => (dark ? 0 : 8)};
  overflow: hidden;
  flex-direction: column;
`;

export const ModalHeader = styled.View`
  justify-content: center;
  align-items: center;
  padding: 18px 18px 12px 18px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ dark }) => getColors(dark).borderLight};
  background-color: ${({ dark }) => getColors(dark).surface};
  min-height: 92px;
  position: relative;
`;

export const ModalScrollArea = styled.ScrollView.attrs({
  showsVerticalScrollIndicator: true,
  nestedScrollEnabled: true,
  keyboardShouldPersistTaps: 'handled',
})`
  flex: 1;
  padding: 14px 16px 0px 16px;
`;

export const ModalFooter = styled.View`
  padding: 16px;
  border-top-width: 1px;
  border-top-color: ${({ dark }) => getColors(dark).borderLight};
  background-color: ${({ dark }) => getColors(dark).surface};
  gap: 8px;
`;

export const CloseModalButton = styled.TouchableOpacity`
  position: absolute;
  top: 12px;
  right: 12px;
  width: 34px;
  height: 34px;
  border-radius: 17px;
  background-color: ${({ dark }) => getColors(dark).surfaceTertiary};
  justify-content: center;
  align-items: center;
  z-index: 20;
`;

export const HeaderCornerAvatar = styled.View`
  position: absolute;
  top: 12px;
  left: 12px;
  width: 34px;
  height: 34px;
  border-radius: 17px;
  background-color: ${({ dark }) => getColors(dark).primaryLight};
  justify-content: center;
  align-items: center;
  z-index: 20;
`;

export const HeaderCornerEmoji = styled.Text`
  font-size: 17px;
`;

/* Animal */

export const AnimalAvatar = styled.View`
  width: ${({ small }) => (small ? '40px' : '60px')};
  height: ${({ small }) => (small ? '40px' : '60px')};
  background-color: ${({ dark }) => getColors(dark).primaryLight};
  border-radius: ${({ small }) => (small ? '20px' : '30px')};
  align-items: center;
  justify-content: center;
  margin-bottom: ${({ small }) => (small ? '0' : '10px')};
  margin-right: ${({ small }) => (small ? '12px' : '0')};
  align-self: center;
`;

export const AnimalInitial = styled.Text`
  font-size: ${({ small }) => (small ? '20px' : '27px')};
  font-weight: bold;
`;

export const AnimalName = styled.Text`
  font-size: 17px;
  font-weight: 800;
  color: ${({ dark }) => getColors(dark).textPrimary};
  margin-bottom: 8px;
  text-align: center;
  line-height: 23px;
  letter-spacing: -0.2px;
  padding-horizontal: 32px;
`;

/* Typography */

export const StatusChip = styled.View`
  background-color: ${({ estado, dark }) => {
    const c = getColors(dark);
    switch (estado) {
      case 'pendiente':
        return c.error;
      case 'en_proceso':
      case 'asignado':
        return c.warning;
      case 'finalizado':
      case 'resuelto':
        return c.success;
      default:
        return c.primary;
    }
  }};
  padding: ${({ small }) => (small ? '3px 8px' : '5px 14px')};
  border-radius: 20px;
  align-self: center;
  justify-content: center;
  align-items: center;
`;

export const StatusText = styled.Text`
  color: #ffffff;
  font-size: ${({ small }) => (small ? '9px' : '11px')};
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  line-height: ${({ small }) => (small ? '13px' : '16px')};
`;

export const DescriptionText = styled.Text`
  font-size: 13px;
  color: ${({ dark }) => getColors(dark).textSecondary};
  line-height: 21px;
  text-align: left;
`;

export const CardDescription = styled.Text`
  font-size: 13px;
  color: ${({ dark }) => getColors(dark).textSecondary};
  line-height: 18px;
  margin-bottom: 10px;
`;

/* Sections */

export const ModalSection = styled.View`
  margin-bottom: 14px;
`;

export const ModalSectionTitle = styled.Text`
  font-size: 13px;
  font-weight: 800;
  color: ${({ dark }) => getColors(dark).textPrimary};
  margin-bottom: 10px;
  letter-spacing: -0.1px;
`;

export const Divider = styled.View`
  height: 1px;
  background-color: ${({ dark }) => getColors(dark).borderLight};
  margin-bottom: 14px;
`;

/* Info */

export const InfoRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 10px;
  width: 100%;
`;

export const InfoIcon = styled.Text`
  font-size: 13px;
  margin-right: 8px;
  width: 18px;
  text-align: center;
`;

export const InfoText = styled.Text`
  font-size: 13px;
  color: ${({ dark }) => getColors(dark).textSecondary};
  font-weight: 500;
  flex: 1;
  line-height: 19px;
`;

export const InfoSection = styled.View`
  padding-top: 12px;
  padding-bottom: 4px;
`;

/* Buttons */

export const ActionButtons = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  width: 100%;
`;

export const HelpButton = styled.TouchableOpacity`
  flex: 1;
  padding: 13px 10px;
  border-radius: 13px;
  align-items: center;
  justify-content: center;
  min-height: 48px;
`;

export const CancelButton = styled.TouchableOpacity`
  flex: 1;
  background-color: ${({ dark }) => getColors(dark).surfaceSecondary};
  padding: 13px 10px;
  border-radius: 13px;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).border};
`;

export const ContactButtons = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  width: 100%;
`;

export const ButtonText = styled.Text`
  font-weight: 700;
  font-size: 13px;
  text-align: center;
  line-height: 18px;
  color: ${({ primary, dark }) =>
    primary ? '#ffffff' : getColors(dark).textPrimary};
`;

/* Cards */

export const RescatesList = styled.View`
  flex: 1;
  min-height: 1px;
`;

export const RescateCard = styled.TouchableOpacity`
  background-color: ${({ dark }) => getColors(dark).surface};
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 10px;
  width: ${screenWidth - 28}px;
  align-self: center;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).borderLight};
  shadow-color: #000;
  shadow-offset: 0px 1px;
  shadow-opacity: ${({ dark }) => (dark ? 0 : 0.04)};
  shadow-radius: 6px;
  elevation: ${({ dark }) => (dark ? 0 : 1)};
  min-height: 100px;
`;

export const CardHeader = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 10px;
`;

export const CardContent = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const CardTitle = styled.Text`
  font-size: 14px;
  font-weight: 700;
  color: ${({ dark }) => getColors(dark).textPrimary};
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
  border-top-color: ${({ dark }) => getColors(dark).borderLight};
  margin-top: 8px;
`;

export const TimeText = styled.Text`
  font-size: 11px;
  color: ${({ dark }) => getColors(dark).textTertiary};
  font-weight: 500;
`;

export const DistanceText = styled.Text`
  font-size: 11px;
  color: ${({ dark }) => getColors(dark).primary};
  font-weight: 700;
`;

/* Stats */

export const StatsContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  background-color: ${({ dark }) => getColors(dark).surface};
  margin: 8px 14px 10px 14px;
  border-radius: 18px;
  padding: 14px 10px;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).borderLight};
`;

export const StatItem = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
`;

export const StatNumber = styled.Text`
  font-size: 18px;
  font-weight: 800;
  color: ${({ dark }) => getColors(dark).primary};
  margin-bottom: 4px;
  text-align: center;
`;

export const StatLabel = styled.Text`
  font-size: 11px;
  font-weight: 600;
  color: ${({ dark }) => getColors(dark).textSecondary};
  text-align: center;
`;

export const DurationText = styled.Text`
  color: #42a8a1;
  font-weight: 700;
  font-size: 13px;
`;

/* Photo / actions */

export const PhotoContainer = styled.View`
  margin-top: 10px;
  margin-bottom: 10px;
  background-color: ${({ dark }) => getColors(dark).surfaceSecondary};
  border-radius: 14px;
  padding: 10px;
  border-width: 1px;
  border-color: ${({ dark }) => getColors(dark).borderLight};
`;

export const PhotoPreview = styled.Image`
  width: 100%;
  height: 180px;
  border-radius: 12px;
  margin-bottom: 10px;
  background-color: ${({ dark }) => getColors(dark).borderLight};
`;

export const ActionContainer = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
`;

export const ActionButton = styled.TouchableOpacity`
  flex: 1;
  background-color: #42a8a1;
  border-radius: 12px;
  min-height: 46px;
  padding: 12px 10px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  opacity: ${({ disabled }) => (disabled ? 0.65 : 1)};
`;

export const ActionButtonText = styled.Text`
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  margin-left: 6px;
`;

export const FinalizarButton = styled.TouchableOpacity`
  flex: 1;
  background-color: ${({ hasPhoto, dark }) =>
    hasPhoto ? getColors(dark).success : getColors(dark).textTertiary};
  border-radius: 12px;
  min-height: 46px;
  padding: 12px 10px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

export const FinalizarButtonText = styled.Text`
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  margin-left: 6px;
`;

export const ProgressContainer = styled.View`
  margin-top: 10px;
  background-color: ${({ dark }) => getColors(dark).primaryLight};
  border-radius: 10px;
  padding: 10px 12px;
`;

export const ProgressText = styled.Text`
  font-size: 12px;
  font-weight: 700;
  color: ${({ dark }) => getColors(dark).primary};
  text-align: center;
`;

/* Empty/loading */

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
  color: ${({ dark }) => getColors(dark).textPrimary};
  text-align: center;
  margin-bottom: 8px;
  line-height: 23px;
  letter-spacing: -0.2px;
`;

export const EmptySubtitle = styled.Text`
  font-size: 14px;
  color: ${({ dark }) => getColors(dark).textTertiary};
  text-align: center;
  line-height: 20px;
  font-weight: 500;
  max-width: 260px;
`;

export const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 48px 24px;
`;

export const LoadingText = styled.Text`
  margin-top: 14px;
  font-size: 14px;
  color: ${({ dark }) => getColors(dark).textSecondary};
  text-align: center;
  font-weight: 600;
  line-height: 20px;
`;

/* Transport */

export const TransportModes = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin: 10px 0 6px 0;
  gap: 4px;
  flex-wrap: nowrap;
`;

export const TransportBtn = styled.TouchableOpacity`
  flex: 1;
  min-width: 0px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 8px 2px;
  border-radius: 10px;
  background-color: ${({ selected, color, dark }) =>
    selected ? color : getColors(dark).surfaceSecondary};
  gap: 3px;
  opacity: ${({ disabled }) => (disabled ? 0.4 : 1)};
  min-height: 36px;
  border-width: 1px;
  border-color: ${({ selected, dark }) =>
    selected ? 'transparent' : getColors(dark).borderLight};
`;

export const TransportText = styled.Text`
  font-size: 9px;
  font-weight: 700;
  color: ${({ selected, dark }) =>
    selected ? '#ffffff' : getColors(dark).textSecondary};
  line-height: 13px;
`;

/* Route info */

export const RouteInfoContainer = styled.View`
  background-color: ${({ dark }) => (dark ? '#082f49' : '#eff6ff')};
  padding: 10px 14px;
  border-radius: 12px;
  margin: 4px 0 8px 0;
  border-left-width: 3px;
  border-left-color: #3b82f6;
`;

export const RouteInfoText = styled.Text`
  font-size: 13px;
  font-weight: 700;
  color: ${({ dark }) => (dark ? '#93c5fd' : '#1d4ed8')};
  text-align: center;
`;

export const LoadingRouteContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 10px 0 14px 0;
  gap: 8px;
`;

/* Navigation */

export const NavigationControls = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
`;

export const NavigationButton = styled.TouchableOpacity`
  padding: 7px 10px;
  border-radius: 10px;
  border-width: 1px;
  border-color: transparent;
`;
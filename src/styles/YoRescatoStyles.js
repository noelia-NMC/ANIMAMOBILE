import styled from 'styled-components/native';
import MapView from 'react-native-maps';
import { Platform, StatusBar, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { height: screenHeight } = Dimensions.get('window');

const getStatusBarHeight = () => {
  if (Platform.OS === 'android') {
    return StatusBar.currentHeight || 24;
  }
  return screenHeight > 800 ? 44 : 20;
};

const lightColors = {
  primary: '#42a8a1',
  primaryDark: '#2d6e68',
  secondary: '#5dc1b9',
  accent: '#8ae0db',
  accentLight: '#b5ffff',
  background: '#eef2f5',
  surface: '#ffffff',
  surfaceSecondary: '#f8fafc',
  textPrimary: '#1f2937',
  textSecondary: '#4b5563',
  textTertiary: '#9ca3af',
  border: '#e5e7eb',
  borderLight: '#f3f4f6',
  error: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',
};

const darkColors = {
  primary: '#42a8a1',
  primaryDark: '#2d6e68',
  secondary: '#5dc1b9',
  accent: '#8ae0db',
  accentLight: '#b5ffff',
  background: '#0f172a',
  surface: '#111827',
  surfaceSecondary: '#1f2937',
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textTertiary: '#94a3b8',
  border: '#334155',
  borderLight: '#1e293b',
  error: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',
};

export const getYoRescatoColors = (dark = false) => (dark ? darkColors : lightColors);

export const colors = lightColors;

export const Container = styled.View`
  flex: 1;
  background-color: ${({ dark }) => getYoRescatoColors(dark).background};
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
`;

export const MapContainer = styled.View`
  margin: 14px 14px 8px 14px;
  height: 300px;
  border-radius: 15px;
  overflow: hidden;
  border-width: 1px;
  border-color: ${({ dark }) => getYoRescatoColors(dark).borderLight};
  background-color: ${({ dark }) => getYoRescatoColors(dark).surface};
`;

export const StyledMap = styled(MapView)`
  flex: 1;
`;

export const FormContainer = styled.View`
  flex: 1;
  background-color: ${({ dark }) => getYoRescatoColors(dark).surface};
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  padding: 18px 18px 10px 18px;
  border-top-color: ${({ dark }) => getYoRescatoColors(dark).border};
`;

export const KeyboardHint = styled.Text`
  font-size: 12px;
  color: ${({ dark }) => getYoRescatoColors(dark).primaryDark};
  background-color: ${({ dark }) => (dark ? '#082f49' : '#ecfeff')};
  border-width: 1px;
  border-color: ${({ dark }) => (dark ? '#0ea5e9' : '#bae6fd')};
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
  line-height: 18px;
  font-weight: 600;
`;

export const InputContainer = styled.View`
  margin-bottom: 16px;
`;

export const InputLabel = styled.Text`
  font-size: 15px;
  font-weight: 700;
  color: ${({ dark }) => getYoRescatoColors(dark).textPrimary};
  margin-bottom: 10px;
  line-height: 20px;
`;

export const Input = styled.TextInput`
  background-color: ${({ dark }) => getYoRescatoColors(dark).surfaceSecondary};
  padding: 16px;
  border-radius: 16px;
  font-size: 15px;
  color: ${({ dark }) => getYoRescatoColors(dark).textPrimary};
  border-width: 1.5px;
  border-color: ${({ dark }) => getYoRescatoColors(dark).border};
  min-height: 56px;
  ${({ multiline }) =>
    multiline
      ? `
    min-height: 120px;
    max-height: 180px;
    text-align-vertical: top;
  `
      : `
    text-align-vertical: center;
  `}
  line-height: 22px;
`;

export const CharacterCount = styled.Text`
  font-size: 12px;
  color: ${({ isNearLimit, dark }) =>
    isNearLimit ? getYoRescatoColors(dark).warning : getYoRescatoColors(dark).textTertiary};
  text-align: right;
  margin-top: 8px;
  font-weight: 500;
`;

export const ButtonContainer = styled.View`
  margin-top: 6px;
  padding-bottom: 10px;
`;

export const Button = styled.TouchableOpacity`
  background-color: ${({ disabled, dark }) =>
    disabled ? getYoRescatoColors(dark).textTertiary : getYoRescatoColors(dark).primary};
  padding: 17px 16px;
  border-radius: 16px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  min-height: 56px;
`;

export const ButtonText = styled.Text`
  color: #ffffff;
  font-weight: 700;
  font-size: 15px;
  margin-left: 8px;
  line-height: 20px;
`;

export const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ dark }) => getYoRescatoColors(dark).background};
  padding: 40px 20px;
`;

export const LoadingText = styled.Text`
  font-size: 15px;
  color: ${({ dark }) => getYoRescatoColors(dark).textSecondary};
  text-align: center;
  font-weight: 500;
  line-height: 20px;
  margin-top: 10px;
`;
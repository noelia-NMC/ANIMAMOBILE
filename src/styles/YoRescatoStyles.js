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

const colors = {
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

export const Container = styled.View`
  flex: 1;
  background-color: ${colors.background};
`;

export const Header = styled(LinearGradient).attrs({
  colors: [colors.primary, colors.secondary],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
})`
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
  border-color: ${colors.borderLight};
  background-color: ${colors.surface};
`;

export const StyledMap = styled(MapView)`
  flex: 1;
`;

/* 
  FIXES:
  - Eliminadas todas las sombras (shadow-* e elevation) que causaban
    la línea/gradiente visible en la parte inferior al ocultar el teclado.
  - border-top-width reducido a 1px con color muy suave para separación limpia.
*/
export const FormContainer = styled.View`
  flex: 1;
  background-color: ${colors.surface};
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  padding: 18px 18px 10px 18px;
  border-top-color: ${colors.border};
`;

export const KeyboardHint = styled.Text`
  font-size: 12px;
  color: ${colors.primaryDark};
  background-color: #ecfeff;
  border-width: 1px;
  border-color: #bae6fd;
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
  color: ${colors.textPrimary};
  margin-bottom: 10px;
  line-height: 20px;
`;

export const Input = styled.TextInput`
  background-color: ${colors.surfaceSecondary};
  padding: 16px;
  border-radius: 16px;
  font-size: 15px;
  color: ${colors.textPrimary};
  border-width: 1.5px;
  border-color: ${colors.border};
  min-height: 56px;
  ${props =>
    props.multiline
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
  color: ${props => (props.isNearLimit ? colors.warning : colors.textTertiary)};
  text-align: right;
  margin-top: 8px;
  font-weight: 500;
`;

export const ButtonContainer = styled.View`
  margin-top: 6px;
  padding-bottom: 10px;
`;

/*
  FIXES:
  - Eliminadas sombras del botón principal para evitar artefactos visuales.
  - El color disabled ya da suficiente feedback visual sin necesitar sombra.
*/
export const Button = styled.TouchableOpacity`
  background-color: ${props => (props.disabled ? colors.textTertiary : colors.primary)};
  padding: 17px 16px;
  border-radius: 16px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  min-height: 56px;
`;

export const ButtonText = styled.Text`
  color: ${colors.surface};
  font-weight: 700;
  font-size: 15px;
  margin-left: 8px;
  line-height: 20px;
`;

export const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${colors.background};
  padding: 40px 20px;
`;

export const LoadingText = styled.Text`
  font-size: 15px;
  color: ${colors.textSecondary};
  text-align: center;
  font-weight: 500;
  line-height: 20px;
  margin-top: 10px;
`;

export { colors };
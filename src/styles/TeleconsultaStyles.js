import styled from 'styled-components/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform } from 'react-native';

const colors = {
  primary: '#42a8a1',
  primaryLight: '#5dc1b9',
  primaryDark: '#2d6e68',
  secondary: '#60a5fa',
  accent: '#f59e0b',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',

  light: {
    background: '#fafbfc',
    backgroundDark: '#f1f5f9',
    surface: '#ffffff',
    textPrimary: '#1e293b',
    textSecondary: '#475569',
    textTertiary: '#64748b',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    borderLight: '#f1f5f9',
    inputBg: '#f8fafc',
    emptyIconStart: '#f8fafc',
    emptyIconEnd: '#f1f5f9',
  },

  dark: {
    background: '#0f172a',
    backgroundDark: '#1e293b',
    surface: '#1e293b',
    textPrimary: '#f1f5f9',
    textSecondary: '#cbd5e1',
    textTertiary: '#94a3b8',
    textMuted: '#64748b',
    border: '#334155',
    borderLight: '#334155',
    inputBg: '#0f172a',
    emptyIconStart: '#334155',
    emptyIconEnd: '#1e293b',
  },

  shadowLight: 'rgba(0, 0, 0, 0.04)',
  shadowMedium: 'rgba(0, 0, 0, 0.08)',

  status: {
    pendiente: '#f59e0b',
    aceptada: '#10b981',
    finalizada: '#6366f1',
    rechazada: '#ef4444',
    cancelada: '#64748b',
  },
};

const getThemeColor = (isDark, key) => (isDark ? colors.dark[key] : colors.light[key]);

export const Container = styled.View`
  flex: 1;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'background')};
`;

export const Header = styled(LinearGradient).attrs({
  colors: ['#42a8a1', '#5dc1b9'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 }
})`
  padding: 20px;
  padding-top: ${Platform.OS === 'ios' ? '60px' : '50px'};
  border-bottom-left-radius: 24px;
  border-bottom-right-radius: 24px;
  ${Platform.select({
    ios: `
      shadow-color: ${colors.primary};
      shadow-offset: 0px 4px;
      shadow-opacity: 0.2;
      shadow-radius: 12px;
    `,
    android: `
      elevation: 8;
    `
  })}
`;

export const HeaderContent = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const HeaderLeft = styled.View`
  flex-direction: row;
  align-items: center;
  flex: 1;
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

export const ScrollContainer = styled.ScrollView.attrs({
  contentContainerStyle: { paddingBottom: 34 },
  showsVerticalScrollIndicator: false,
})`
  flex: 1;
`;

export const FormSection = styled.View`
  padding: 18px 16px 0;
`;

export const FormCard = styled.View`
  background-color: ${({ isDark }) => getThemeColor(isDark, 'surface')};
  border-radius: 20px;
  padding: 18px;
  ${Platform.select({
    ios: `
      shadow-color: ${colors.shadowMedium};
      shadow-offset: 0px 5px;
      shadow-opacity: 1;
      shadow-radius: 12px;
    `,
    android: `
      elevation: 4;
    `,
  })}
  border-width: 1px;
  border-color: ${({ isDark }) => getThemeColor(isDark, 'borderLight')};
  position: relative;
  overflow: hidden;
`;

export const FormCardBackground = styled.View`
  position: absolute;
  top: -36px;
  right: -36px;
  width: 90px;
  height: 90px;
  border-radius: 45px;
  background-color: ${colors.primaryLight};
  opacity: 0.05;
`;

export const FormHeader = styled.View`
  align-items: center;
  margin-bottom: 14px;
`;

export const FormIconContainer = styled(LinearGradient).attrs({
  colors: ['#42a8a1', '#5dc1b9'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
})`
  width: 42px;
  height: 42px;
  border-radius: 21px;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
`;

export const FormTitle = styled.Text`
  font-size: 17px;
  font-weight: 700;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  text-align: center;
  margin-bottom: 4px;
`;

export const FormSubtitle = styled.Text`
  font-size: 12px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textSecondary')};
  text-align: center;
  line-height: 18px;
`;

export const InputGroup = styled.View`
  margin-bottom: 14px;
`;

export const Label = styled.Text`
  font-size: 13px;
  font-weight: 600;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  margin-bottom: 8px;
`;

export const PickerContainer = styled.View`
  background-color: ${({ isDark }) => getThemeColor(isDark, 'inputBg')};
  border-radius: 14px;
  border-width: 1.5px;
  border-color: ${({ isDark }) => getThemeColor(isDark, 'border')};
  overflow: hidden;
`;

export const Input = styled.TextInput`
  background-color: ${({ isDark }) => getThemeColor(isDark, 'inputBg')};
  border-radius: 14px;
  border-width: 1.5px;
  border-color: ${({ isDark }) => getThemeColor(isDark, 'border')};
  padding: 14px 16px;
  min-height: 84px;
  text-align-vertical: top;
  font-size: 13px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  line-height: 18px;
`;

export const SubmitButton = styled.TouchableOpacity`
  margin-top: 4px;
  border-radius: 16px;
  overflow: hidden;
`;

export const SubmitButtonGradient = styled(LinearGradient)`
  padding: 13px 14px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
`;

export const SubmitButtonText = styled.Text`
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

export const SearchContainer = styled.View`
  padding: 0 16px;
  margin-top: 16px;
`;

export const SearchCard = styled.View`
  background-color: ${({ isDark }) => getThemeColor(isDark, 'surface')};
  border-radius: 18px;
  padding: 14px;
  ${Platform.select({
    ios: `
      shadow-color: ${colors.shadowLight};
      shadow-offset: 0px 3px;
      shadow-opacity: 1;
      shadow-radius: 6px;
    `,
    android: `
      elevation: 3;
    `,
  })}
  border-width: 1px;
  border-color: ${({ isDark }) => getThemeColor(isDark, 'borderLight')};
`;

export const SearchInput = styled.TextInput`
  background-color: ${({ isDark }) => getThemeColor(isDark, 'inputBg')};
  border-radius: 14px;
  border-width: 1.5px;
  border-color: ${({ isDark }) => getThemeColor(isDark, 'border')};
  padding: 13px 16px;
  font-size: 13px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  margin-bottom: 12px;
`;

export const FiltersContainer = styled.View`
  gap: 10px;
`;

export const FilterRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

export const FilterButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: 8px 11px;
  border-radius: 18px;
  border-width: 1.5px;
  border-color: ${({ isActive, isDark }) =>
    isActive ? colors.primary : getThemeColor(isDark, 'border')};
  background-color: ${({ isActive, isDark }) =>
    isActive ? colors.primary : getThemeColor(isDark, 'surface')};
  gap: 5px;
  position: relative;
`;

export const FilterButtonText = styled.Text`
  font-size: 11px;
  font-weight: 600;
  color: ${({ isActive }) => (isActive ? '#ffffff' : colors.primary)};
`;

export const ActiveFilterDot = styled.View`
  width: 5px;
  height: 5px;
  border-radius: 3px;
  background-color: #ffffff;
  position: absolute;
  top: 4px;
  right: 4px;
`;

export const ClearFiltersButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 7px 14px;
  border-radius: 10px;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'backgroundDark')};
  gap: 6px;
  align-self: center;
`;

export const ClearFiltersText = styled.Text`
  font-size: 11px;
  font-weight: 600;
  color: ${colors.error};
`;

export const ResultsContainer = styled.View`
  margin: 0 16px 12px;
  padding: 10px 12px;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'surface')};
  border-radius: 10px;
  border-left-width: 4px;
  border-left-color: ${colors.primary};
`;

export const ResultsText = styled.Text`
  font-size: 11px;
  font-weight: 600;
  color: ${({ isDark }) => getThemeColor(isDark, 'textSecondary')};
`;

export const SectionContainer = styled.View`
  margin-top: 20px;
`;

export const SectionHeader = styled.View`
  flex-direction: row;
  align-items: center;
  margin: 0 16px 12px;
  padding: 12px 14px;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'surface')};
  border-radius: 14px;
  ${Platform.select({
    ios: `
      shadow-color: ${colors.shadowLight};
      shadow-offset: 0px 2px;
      shadow-opacity: 1;
      shadow-radius: 4px;
    `,
    android: `
      elevation: 2;
    `,
  })}
`;

export const SectionIconContainer = styled(LinearGradient).attrs({
  colors: ['#60a5fa', '#42a8a1'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
})`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
`;

export const SectionTitleContainer = styled.View`
  flex: 1;
`;

export const SectionTitle = styled.Text`
  font-size: 14px;
  font-weight: 700;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  margin-bottom: 1px;
`;

export const SectionSubtitle = styled.Text`
  font-size: 11px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textSecondary')};
  font-weight: 500;
`;

export const ConsultasListContainer = styled.ScrollView.attrs({
  showsVerticalScrollIndicator: false,
  nestedScrollEnabled: true,
  contentContainerStyle: { paddingBottom: 6 },
})`
  margin: 0 16px;
  max-height: 540px;
`;

export const ConsultasInnerContent = styled.View`
  padding-right: 2px;
`;

export const ConsultaCard = styled.TouchableOpacity`
  background-color: ${({ isDark }) => getThemeColor(isDark, 'surface')};
  margin-bottom: 12px;
  border-radius: 18px;
  padding: 16px;
  ${Platform.select({
    ios: `
      shadow-color: ${colors.shadowMedium};
      shadow-offset: 0px 3px;
      shadow-opacity: 1;
      shadow-radius: 8px;
    `,
    android: `
      elevation: 3;
    `,
  })}
  border-left-width: 5px;
  border-left-color: ${(props) => colors.status[props.estado] || colors.light.textMuted};
  position: relative;
  overflow: hidden;
`;

export const ConsultaCardBackground = styled.View`
  position: absolute;
  top: -24px;
  right: -24px;
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background-color: ${(props) => colors.status[props.estado] || colors.light.textMuted};
  opacity: 0.03;
`;

export const CardHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;

export const CardTitleContainer = styled.View`
  flex: 1;
  margin-right: 10px;
`;

export const CardTitle = styled.Text`
  font-size: 13px;
  font-weight: 700;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  margin-bottom: 3px;
`;

export const CardDate = styled.Text`
  font-size: 10px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textTertiary')};
  font-weight: 500;
`;

export const StatusContainer = styled.View`
  align-items: flex-end;
`;

export const StatusPill = styled.View`
  padding: 6px 10px;
  border-radius: 16px;
  background-color: ${(props) => colors.status[props.estado] || colors.light.textMuted};
`;

export const StatusText = styled.Text`
  color: #ffffff;
  font-weight: 700;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.7px;
`;

export const InfoContainer = styled.View`
  gap: 10px;
  margin-bottom: 12px;
`;

export const InfoRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'inputBg')};
  padding: 12px;
  border-radius: 10px;
`;

export const InfoIconContainer = styled.View`
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background-color: ${colors.primary};
  justify-content: center;
  align-items: center;
  margin-right: 10px;
  margin-top: 1px;
`;

export const InfoTextContainer = styled.View`
  flex: 1;
`;

export const InfoLabel = styled.Text`
  font-size: 9px;
  font-weight: 600;
  color: ${({ isDark }) => getThemeColor(isDark, 'textSecondary')};
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 3px;
`;

export const InfoText = styled.Text`
  font-size: 11px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  line-height: 17px;
  font-weight: 500;
`;

export const VideoCallButton = styled.TouchableOpacity`
  border-radius: 14px;
  overflow: hidden;
`;

export const VideoCallGradient = styled(LinearGradient).attrs({
  colors: ['#10b981', '#059669'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
})`
  padding: 13px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

export const VideoCallButtonText = styled.Text`
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

export const EmptyStateContainer = styled.View`
  align-items: center;
  padding: 40px 20px;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'surface')};
  margin: 0 16px;
  border-radius: 18px;
`;

export const EmptyStateIconContainer = styled(LinearGradient).attrs((props) => ({
  colors: [
    props.isDark ? colors.dark.emptyIconStart : colors.light.emptyIconStart,
    props.isDark ? colors.dark.emptyIconEnd : colors.light.emptyIconEnd,
  ],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
}))`
  width: 78px;
  height: 78px;
  border-radius: 39px;
  justify-content: center;
  align-items: center;
  margin-bottom: 18px;
`;

export const EmptyStateTitle = styled.Text`
  font-size: 17px;
  font-weight: 700;
  color: ${({ isDark }) => getThemeColor(isDark, 'textPrimary')};
  text-align: center;
  margin-bottom: 8px;
`;

export const EmptyStateText = styled.Text`
  font-size: 13px;
  color: ${({ isDark }) => getThemeColor(isDark, 'textSecondary')};
  text-align: center;
  line-height: 20px;
  max-width: 280px;
`;

export const EmptyStateButton = styled.TouchableOpacity`
  margin-top: 18px;
  background-color: ${colors.primary};
  padding: 12px 20px;
  border-radius: 10px;
`;

export const EmptyStateButtonText = styled.Text`
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
`;

export const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ isDark }) => getThemeColor(isDark, 'background')};
  padding: 30px;
`;

export const LoadingIconContainer = styled(LinearGradient).attrs({
  colors: ['#42a8a1', '#5dc1b9'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
})`
  width: 70px;
  height: 70px;
  border-radius: 35px;
  justify-content: center;
  align-items: center;
  margin-bottom: 18px;
`;

export const LoadingText = styled.Text`
  font-size: 15px;
  font-weight: 600;
  color: ${({ isDark }) => getThemeColor(isDark, 'textSecondary')};
  text-align: center;
`;
import styled from 'styled-components/native';

const lightColors = {
  primary: '#42a8a1',
  primaryDark: '#2f8f89',
  primarySoft: '#e8f7f6',
  secondary: '#0f172a',
  background: '#f4f7f9',
  surface: '#ffffff',
  surfaceSecondary: '#f8fafc',
  border: '#e5e7eb',
  textPrimary: '#1f2937',
  textSecondary: '#6b7280',
  textLight: '#9ca3af',
  danger: '#ef4444',
  success: '#10b981',
};

const darkColors = {
  primary: '#42a8a1',
  primaryDark: '#5dc1b9',
  primarySoft: '#163836',
  secondary: '#e5e7eb',
  background: '#0f172a',
  surface: '#1e293b',
  surfaceSecondary: '#111827',
  border: '#334155',
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textLight: '#94a3b8',
  danger: '#ef4444',
  success: '#10b981',
};

export const colors = lightColors;

export const getReportesColors = (isDarkMode = false) =>
  isDarkMode ? darkColors : lightColors;

export const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).background};
`;

export const ScrollContainer = styled.ScrollView.attrs(() => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: {
    padding: 16,
    paddingBottom: 36,
  },
}))``;

export const Header = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 16px;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).surface};
  border-bottom-width: 1px;
  border-bottom-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).border};
`;

export const BackButton = styled.TouchableOpacity`
  width: 42px;
  height: 42px;
  border-radius: 21px;
  align-items: center;
  justify-content: center;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).primarySoft};
  margin-right: 12px;
`;

export const HeaderTextBox = styled.View`
  flex: 1;
`;

export const HeaderTitle = styled.Text`
  font-size: 22px;
  font-weight: 800;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textPrimary};
`;

export const HeaderSubtitle = styled.Text`
  font-size: 13px;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textSecondary};
  margin-top: 2px;
`;

export const Card = styled.View`
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).surface};
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 16px;
  border-width: 1px;
  border-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).border};
`;

export const CardTitle = styled.Text`
  font-size: 17px;
  font-weight: 800;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textPrimary};
  margin-bottom: 8px;
`;

export const CardDescription = styled.Text`
  font-size: 13px;
  line-height: 20px;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textSecondary};
`;

export const SectionTitle = styled.Text`
  font-size: 15px;
  font-weight: 800;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textPrimary};
  margin-bottom: 12px;
`;

export const OptionGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
`;

export const OptionCard = styled.TouchableOpacity`
  width: 48.5%;
  background-color: ${({ selected, isDarkMode }) => {
    const c = getReportesColors(isDarkMode);
    return selected ? c.primarySoft : c.surface;
  }};
  border-width: 1.5px;
  border-color: ${({ selected, isDarkMode }) => {
    const c = getReportesColors(isDarkMode);
    return selected ? c.primary : c.border;
  }};
  border-radius: 16px;
  padding: 14px;
  margin-bottom: 10px;
`;

export const OptionTitle = styled.Text`
  font-size: 15px;
  font-weight: 800;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textPrimary};
  margin-top: 8px;
`;

export const OptionText = styled.Text`
  font-size: 12px;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textSecondary};
  margin-top: 4px;
  line-height: 18px;
`;

export const Label = styled.Text`
  font-size: 13px;
  font-weight: 700;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textPrimary};
  margin-bottom: 8px;
`;

export const PickerBox = styled.View`
  border-width: 1px;
  border-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).border};
  border-radius: 14px;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).surfaceSecondary};
  overflow: hidden;
  margin-bottom: 14px;
`;

export const DateRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
`;

export const DateCol = styled.View`
  width: 48.5%;
`;

export const DateButton = styled.TouchableOpacity`
  border-width: 1px;
  border-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).border};
  border-radius: 14px;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).surfaceSecondary};
  padding: 14px;
  flex-direction: row;
  align-items: center;
`;

export const DateButtonText = styled.Text`
  margin-left: 8px;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).textPrimary};
  font-size: 14px;
  font-weight: 600;
`;

export const InfoBox = styled.View`
  margin-top: 10px;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).primarySoft};
  border-radius: 14px;
  padding: 12px;
`;

export const InfoText = styled.Text`
  font-size: 12px;
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).primaryDark};
  line-height: 18px;
  font-weight: 600;
`;

export const ExportButton = styled.TouchableOpacity`
  background-color: ${({ disabled, isDarkMode }) => {
    const c = getReportesColors(isDarkMode);
    return disabled ? c.textLight : c.primary;
  }};
  border-radius: 16px;
  min-height: 54px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  margin-top: 10px;
`;

export const ExportButtonText = styled.Text`
  color: white;
  font-size: 15px;
  font-weight: 800;
  margin-left: 8px;
`;

export const RowBetween = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

export const SmallBadge = styled.View`
  padding: 6px 10px;
  border-radius: 999px;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).primarySoft};
`;

export const SmallBadgeText = styled.Text`
  color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).primaryDark};
  font-size: 11px;
  font-weight: 800;
`;

export const Separator = styled.View`
  height: 1px;
  background-color: ${({ isDarkMode }) =>
    getReportesColors(isDarkMode).border};
  margin: 12px 0;
`;
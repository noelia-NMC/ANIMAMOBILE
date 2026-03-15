import styled from 'styled-components/native';
import { LinearGradient } from 'expo-linear-gradient';

const colors = {
  primary: '#42a8a1',
  primaryDark: '#2d6e68',
  background: '#f8fafa',
  surface: '#ffffff',
  textPrimary: '#1f2937',
  textSecondary: '#4b5563',
  textTertiary: '#9ca3af',
  border: '#e5e7eb',
  shadow: 'rgba(0, 0, 0, 0.05)',

  darkBackground: '#0f172a',
  darkSurface: '#1e293b',
  darkTextPrimary: '#f1f5f9',
  darkTextSecondary: '#94a3b8',
  darkTextTertiary: '#94a3b8',
  darkBorder: '#334155',
};

export const ScreenContainer = styled.ScrollView.attrs({
  contentContainerStyle: {
    paddingBottom: 70,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  showsVerticalScrollIndicator: false,
  keyboardShouldPersistTaps: 'handled',
})`
  flex: 1;
  background-color: ${({ $isDark }) => ($isDark ? colors.darkBackground : colors.background)};
`;

export const HeaderContainer = styled.View`
  align-items: center;
  margin-top: 10px;
  margin-bottom: 26px;
`;

export const Title = styled.Text`
  font-size: 26px;
  font-weight: 700;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextPrimary : colors.textPrimary)};
  text-align: center;
`;

export const Subtitle = styled.Text`
  font-size: 16px;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextSecondary : colors.textSecondary)};
  text-align: center;
  margin-top: 8px;
  line-height: 22px;
`;

export const FormSection = styled.View`
  margin-bottom: 18px;
`;

export const Label = styled.Text`
  font-size: 15px;
  font-weight: 600;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextSecondary : colors.textSecondary)};
  margin-bottom: 10px;
`;

export const InputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ $isDark }) => ($isDark ? colors.darkSurface : colors.surface)};
  border-radius: 12px;
  border: 1px solid ${({ $isDark }) => ($isDark ? colors.darkBorder : colors.border)};
  padding-horizontal: 15px;
  shadow-color: #000;
  shadow-opacity: 0.06;
  shadow-radius: 10px;
  shadow-offset: 0px 4px;
  elevation: 2;
`;

export const Input = styled.TextInput.attrs(({ $isDark }) => ({
  placeholderTextColor: $isDark ? colors.darkTextTertiary : colors.textTertiary,
}))`
  flex: 1;
  height: 52px;
  font-size: 16px;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextPrimary : colors.textPrimary)};
`;

export const PickerContainer = styled.View`
  background-color: ${({ $isDark }) => ($isDark ? colors.darkSurface : colors.surface)};
  border-radius: 12px;
  border: 1px solid ${({ $isDark }) => ($isDark ? colors.darkBorder : colors.border)};
  overflow: hidden;
  shadow-color: #000;
  shadow-opacity: 0.06;
  shadow-radius: 10px;
  shadow-offset: 0px 4px;
  elevation: 2;
`;

export const DatePressable = styled.Pressable`
  width: 100%;
`;

export const SpeciesSelector = styled.View`
  flex-direction: row;
  gap: 12px;
`;

export const SpeciesButton = styled.TouchableOpacity`
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  border-radius: 12px;
  border: 2px solid ${({ isActive, $isDark }) =>
    isActive ? colors.primary : $isDark ? colors.darkBorder : colors.border};
  background-color: ${({ isActive, $isDark }) =>
    isActive ? `${colors.primary}1A` : $isDark ? colors.darkSurface : colors.surface};
  shadow-color: #000;
  shadow-opacity: 0.05;
  shadow-radius: 10px;
  shadow-offset: 0px 4px;
`;

export const SpeciesText = styled.Text`
  font-size: 16px;
  font-weight: 600;
  color: ${({ isActive, $isDark }) =>
    isActive ? colors.primaryDark : $isDark ? colors.darkTextSecondary : colors.textSecondary};
`;

export const CollarSection = styled.View`
  background-color: ${({ $isDark }) => ($isDark ? colors.darkSurface : colors.surface)};
  border-radius: 16px;
  padding: 18px;
  margin-top: 8px;
  border: 1px solid ${({ $isDark }) => ($isDark ? colors.darkBorder : colors.border)};
  shadow-color: #000;
  shadow-opacity: 0.06;
  shadow-radius: 12px;
  shadow-offset: 0px 6px;
  elevation: 2;
`;

export const CollarTitle = styled.Text`
  font-size: 16px;
  font-weight: 700;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextPrimary : colors.primaryDark)};
  margin-bottom: 12px;
  text-align: center;
`;

export const CollarInfo = styled.Text`
  font-size: 13px;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextSecondary : colors.textSecondary)};
  line-height: 18px;
  text-align: center;
  margin-top: 10px;
`;

export const SubmitButton = styled.TouchableOpacity`
  border-radius: 12px;
  margin-top: 10px;
  margin-bottom: 10px;
  overflow: hidden;
  shadow-color: #000;
  shadow-opacity: 0.08;
  shadow-radius: 12px;
  shadow-offset: 0px 6px;
  elevation: 3;
`;

export const SubmitButtonGradient = styled(LinearGradient)`
  padding: 16px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
`;

export const SubmitButtonText = styled.Text`
  color: #fff;
  font-size: 16px;
  font-weight: bold;
`;
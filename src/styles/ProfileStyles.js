import styled from 'styled-components/native';

const colors = {
  primary: '#42a8a1',
  primaryDark: '#2d6e68',
  background: '#f8fafa',
  surface: '#ffffff',
  textPrimary: '#1a202c',
  textSecondary: '#4a5568',
  textTertiary: '#718096',
  lightGray: '#e2e8f0',
  border: '#edf2f7',
  shadow: 'rgba(0, 0, 0, 0.08)',

  darkBackground: '#0f172a',
  darkSurface: '#1e293b',
  darkTextPrimary: '#f1f5f9',
  darkTextSecondary: '#cbd5e1',
  darkTextTertiary: '#94a3b8',
  darkLightGray: '#334155',
  darkBorder: '#334155',
};

export const ScreenContainer = styled.ScrollView.attrs({
  showsVerticalScrollIndicator: false,
})`
  flex: 1;
  background-color: ${({ $isDark }) => ($isDark ? colors.darkBackground : colors.background)};
`;

export const FormContainer = styled.View`
  padding: 24px;
`;

export const Section = styled.View`
  margin-bottom: 18px;
`;

export const Card = styled.View`
  background-color: ${({ $isDark }) => ($isDark ? colors.darkSurface : colors.surface)};
  border-radius: 16px;
  padding: 20px;
  shadow-color: #000;
  shadow-opacity: 0.08;
  shadow-radius: 12px;
  shadow-offset: 0px 6px;
  elevation: 4;
  border: 1px solid ${({ $isDark }) => ($isDark ? colors.darkBorder : colors.border)};
`;

export const SectionHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

export const Title = styled.Text`
  font-size: 18px;
  font-weight: 800;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextPrimary : colors.textPrimary)};
`;

export const PetName = styled.Text`
  font-size: 20px;
  font-weight: 800;
  color: ${colors.primary};
`;

export const Label = styled.Text`
  font-size: 12px;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextTertiary : colors.textTertiary)};
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const Value = styled.Text`
  font-size: 13px;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextSecondary : colors.textSecondary)};
  margin-top: 4px;
`;

export const InfoRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: 14px;
`;

export const InfoTextContainer = styled.View`
  margin-left: 14px;
  flex: 1;
  justify-content: center;
`;

export const InputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ $isDark }) => ($isDark ? colors.darkSurface : colors.surface)};
  border: 1px solid ${({ $isDark }) => ($isDark ? colors.darkBorder : colors.border)};
  border-radius: 12px;
  padding-horizontal: 16px;
  margin-bottom: 16px;
  min-height: 52px;
`;

export const Input = styled.TextInput.attrs(({ $isDark }) => ({
  placeholderTextColor: $isDark ? colors.darkTextTertiary : colors.textTertiary,
}))`
  flex: 1;
  padding-vertical: 14px;
  font-size: 16px;
  color: ${({ $isDark }) => ($isDark ? colors.darkTextPrimary : colors.textPrimary)};
  margin-left: 12px;
`;

export const TextArea = styled(Input)`
  height: 120px;
  text-align-vertical: top;
  padding-top: 14px;
`;

export const StyledButton = styled.TouchableOpacity`
  background-color: ${colors.primary};
  padding: 16px;
  border-radius: 12px;
  align-items: center;
  justify-content: center;
  margin-top: 24px;
  flex-direction: row;
  min-height: 52px;
`;

export const ButtonText = styled.Text`
  color: #ffffff;
  font-size: 18px;
  font-weight: bold;
  margin-left: 8px;
  line-height: 24px;
`;

export const EditLink = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: 8px;
`;

export const EditLinkText = styled.Text`
  font-size: 15px;
  color: ${colors.primary};
  font-weight: 800;
  margin-left: 8px;
  line-height: 20px;
`;

export const AvatarContainer = styled.TouchableOpacity`
  align-items: center;
  margin-bottom: 24px;
  position: relative;
`;

export const AvatarImage = styled.Image`
  width: 140px;
  height: 140px;
  border-radius: 70px;
  border-width: 4px;
  border-color: ${colors.primary};
`;

export const AvatarPlaceholder = styled.View`
  width: 140px;
  height: 140px;
  border-radius: 70px;
  background-color: ${({ $isDark }) => ($isDark ? colors.darkLightGray : colors.lightGray)};
  justify-content: center;
  align-items: center;
  border-width: 4px;
  border-color: ${({ $isDark }) => ($isDark ? colors.darkBorder : '#d1d5db')};
`;

export const EditIconCircle = styled.View`
  position: absolute;
  bottom: 5px;
  right: 5px;
  background-color: ${({ $isDark }) => ($isDark ? colors.darkSurface : colors.surface)};
  width: 40px;
  height: 40px;
  border-radius: 20px;
  justify-content: center;
  align-items: center;
  shadow-color: #000;
  shadow-opacity: 0.10;
  shadow-radius: 6px;
  shadow-offset: 0px 3px;
  elevation: 4;
`;
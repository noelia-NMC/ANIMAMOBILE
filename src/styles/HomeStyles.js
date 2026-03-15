import styled from 'styled-components/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, Platform } from 'react-native';

const { width } = Dimensions.get('window');

const lightColors = {
  primary: '#42a8a1',
  primaryDark: '#2d6e68',
  secondary: '#5dc1b9',
  accent: '#8ae0db',
  accentLight: '#b5ffff',
  background: '#eef2f5',
  surface: '#f8fafc',
  textPrimary: '#1f2937',
  textSecondary: '#4b5563',
  textTertiary: '#9ca3af',
  border: '#e5e7eb',
  error: '#ef4444',
  shadowLight: '#ffffff',
  shadowDark: 'rgba(163, 177, 198, 0.6)',
  chatbot: '#42a8a1',
  modalBackground: '#ffffff',
  modalTitle: '#333333',
  petSelectActive: '#eef6ff',
  addPetBackground: '#e8f5e9',
  addPetText: '#388e3c',
};

const darkColors = {
  primary: '#42a8a1',
  primaryDark: '#2d6e68',
  secondary: '#5dc1b9',
  accent: '#8ae0db',
  accentLight: '#b5ffff',
  background: '#0f172a',
  surface: '#1e293b',
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textTertiary: '#64748b',
  border: '#334155',
  error: '#ef4444',
  shadowLight: 'rgba(255, 255, 255, 0.03)',
  shadowDark: 'rgba(0, 0, 0, 0.45)',
  chatbot: '#42a8a1',
  modalBackground: '#1e293b',
  modalTitle: '#f1f5f9',
  petSelectActive: '#243244',
  addPetBackground: '#0f2d24',
  addPetText: '#86efac',
};

const getColors = (dark) => (dark ? darkColors : lightColors);

export const Container = styled.View`
  flex: 1;
  background-color: ${({ dark }) => getColors(dark).background};
`;

export const CenteredContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ dark }) => getColors(dark).background};
  padding: 24px;
`;

export const GradientHeader = styled(LinearGradient)`
  padding-top: 30px;
  padding-bottom: 50px;
  padding-horizontal: 24px;
  border-bottom-left-radius: 50px;
  border-bottom-right-radius: 50px;
`;

export const HeaderContent = styled.View`
  gap: 15px;
  margin-top: -5px;
`;

export const HeaderRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

export const HeaderSubCont = styled.View`
  flex-direction: center;
  align-items: center;
`;

export const HeaderTitle = styled.Text`
  font-size: 28px;
  font-weight: 800;
  color: #fff;
`;

export const HeaderSubtitle = styled.Text`
  font-size: 16px;
  color: #fff;
  opacity: 0.85;
`;

export const MenuButton = styled.TouchableOpacity`
  padding: 8px;
`;

export const NotificationBadge = styled.View`
  position: absolute;
  right: -5px;
  top: -5px;
  background-color: ${({ dark }) => getColors(dark).error};
  border-radius: 10px;
  min-width: 20px;
  height: 20px;
  justify-content: center;
  align-items: center;
  border: 2px solid ${({ dark }) => getColors(dark).primary};
`;

export const NotificationText = styled.Text`
  color: #fff;
  font-size: 10px;
  font-weight: 700;
`;

export const Content = styled.ScrollView.attrs({
  contentContainerStyle: {
    paddingBottom: 130,
  },
})`
  padding-horizontal: 20px;
  flex: 1;
  margin-top: -30px;
`;

export const WelcomeSection = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background-color: ${({ dark }) => getColors(dark).surface};
  border-radius: 24px;
  shadow-color: ${({ dark }) => getColors(dark).shadowDark};
  shadow-offset: 6px 6px;
  shadow-opacity: ${({ dark }) => (dark ? 0.5 : 1)};
  shadow-radius: 12px;
  ${Platform.select({
    android: { elevation: 8 },
    ios: `
      box-shadow: -6px -6px 12px rgba(255, 255, 255, 0.04);
    `,
  })}
`;

export const WelcomeMessage = styled.Text`
  font-size: 22px;
  font-weight: 700;
  color: ${({ dark }) => getColors(dark).textPrimary};
`;

export const WelcomeName = styled.Text`
  font-size: 15px;
  color: ${({ dark }) => getColors(dark).textSecondary};
  font-weight: 500;
`;

export const PetAvatarContainer = styled.TouchableOpacity`
  width: 70px;
  height: 70px;
  border-radius: 35px;
  background-color: ${({ dark }) => getColors(dark).surface};
  padding: 4px;
  shadow-color: ${({ dark }) => getColors(dark).shadowDark};
  shadow-offset: 4px 4px;
  shadow-opacity: ${({ dark }) => (dark ? 0.45 : 1)};
  shadow-radius: 8px;
  ${Platform.select({
    android: { elevation: 6 },
    ios: `
      box-shadow: -4px -4px 8px rgba(255, 255, 255, 0.04);
    `,
  })}
`;

export const PetAvatar = styled.Image`
  width: 100%;
  height: 100%;
  border-radius: 27px;
`;

export const CardsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
`;

export const Card = styled.TouchableOpacity`
  width: ${(width - 60) / 2}px;
  background-color: ${({ dark }) => getColors(dark).surface};
  border-radius: 20px;
  overflow: visible;
  margin-bottom: 20px;
  shadow-color: ${({ dark }) => getColors(dark).shadowDark};
  shadow-offset: 8px 8px;
  shadow-opacity: ${({ dark }) => (dark ? 0.45 : 1)};
  shadow-radius: 16px;
  ${Platform.select({
    android: { elevation: 10 },
    ios: `
      box-shadow: -8px -8px 16px rgba(255, 255, 255, 0.04);
    `,
  })}
`;

export const CardGradient = styled(LinearGradient)`
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  padding: 20px;
  align-items: flex-start;
  min-height: 90px;
`;

export const CardIcon = styled.View`
  background-color: rgba(255, 255, 255, 0.2);
  padding: 10px;
  border-radius: 16px;
`;

export const CardContent = styled.View`
  padding: 16px;
  background-color: ${({ dark }) => getColors(dark).surface};
  border-bottom-left-radius: 20px;
  border-bottom-right-radius: 20px;
  min-height: 90px;
`;

export const CardTitle = styled.Text`
  font-size: 16px;
  font-weight: 700;
  color: ${({ dark }) => getColors(dark).textPrimary};
  margin-bottom: 5px;
`;

export const CardDescription = styled.Text`
  font-size: 12px;
  color: ${({ dark }) => getColors(dark).textSecondary};
  line-height: 16px;
`;

export const FooterContainer = styled.View`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  align-items: center;
`;

export const BottomNavigation = styled.View`
  flex-direction: row;
  height: 60px;
  width: 95%;
  margin-bottom: 25px;
  background-color: ${({ dark }) => getColors(dark).surface};
  border-radius: 25px;
  justify-content: space-around;
  align-items: center;
  shadow-color: ${({ dark }) => getColors(dark).shadowDark};
  shadow-offset: 10px 10px;
  shadow-opacity: ${({ dark }) => (dark ? 0.45 : 1)};
  shadow-radius: 20px;
  ${Platform.select({
    android: { elevation: 12 },
    ios: `
      box-shadow: -10px -10px 20px rgba(255, 255, 255, 0.04);
    `,
  })}
`;

export const NavButton = styled.TouchableOpacity`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 10px;
`;

export const NavButtonText = styled.Text`
  font-size: 11px;
  color: ${({ active, dark }) =>
    active ? getColors(dark).primary : getColors(dark).textTertiary};
  font-weight: ${({ active }) => (active ? '700' : '500')};
`;

export const QuickActionButton = styled.TouchableOpacity`
  position: absolute;
  bottom: 45px;
  width: 68px;
  height: 68px;
  border-radius: 34px;
  background-color: ${({ dark }) => getColors(dark).primary};
  justify-content: center;
  align-items: center;
  shadow-color: ${({ dark }) => getColors(dark).primary};
  shadow-offset: 0px 8px;
  shadow-opacity: 0.4;
  shadow-radius: 15px;
  elevation: 15;
`;

export const ButtonNotch = styled.View``;

export const ChangePetIcon = styled.View`
  position: absolute;
  bottom: -4px;
  right: -4px;
  background-color: ${({ dark }) => getColors(dark).primary};
  border-radius: 10px;
  padding: 3px;
  border: 2px solid #fff;
  elevation: 8;
`;

export const ChatbotButton = styled.View`
  position: absolute;
  bottom: 120px;
  right: 20px;
  width: 60px;
  height: 60px;
  border-radius: 30px;
  background-color: ${({ dark }) => getColors(dark).chatbot};
  justify-content: center;
  align-items: center;
  shadow-color: ${({ dark }) => getColors(dark).chatbot};
  shadow-offset: 0px 6px;
  shadow-opacity: 0.4;
  shadow-radius: 12px;
  elevation: 12;
`;

export const ModalOverlay = styled.TouchableOpacity.attrs({
  activeOpacity: 1,
})`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.6);
  justify-content: center;
  align-items: center;
  padding: 20px;
`;

export const ModalContentContainer = styled.View`
  background-color: ${({ dark }) => getColors(dark).modalBackground};
  border-radius: 20px;
  padding: 20px;
  width: 100%;
  max-height: 80%;
  elevation: 10;
  shadow-color: #000;
  shadow-opacity: 0.2;
  shadow-radius: 10px;
`;

export const ModalHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-left: 30px;
`;

export const ModalTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${({ dark }) => getColors(dark).modalTitle};
  text-align: center;
  flex: 1;
`;

export const CloseModalButton = styled.TouchableOpacity`
  padding: 5px;
`;

export const PetSelectItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: 15px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ dark }) => getColors(dark).border};
  background-color: ${({ isActive, dark }) =>
    isActive ? getColors(dark).petSelectActive : 'transparent'};
  border-radius: 12px;
  margin-bottom: 10px;
`;

export const PetSelectAvatar = styled.Image`
  width: 50px;
  height: 50px;
  border-radius: 25px;
  margin-right: 15px;
`;

export const PetSelectName = styled.Text`
  font-size: 18px;
  font-weight: 600;
  color: ${({ dark }) => getColors(dark).textPrimary};
`;

export const AddPetButton = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 15px;
  margin-top: 15px;
  border-radius: 12px;
  background-color: ${({ dark }) => getColors(dark).addPetBackground};
`;

export const AddPetButtonText = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: ${({ dark }) => getColors(dark).addPetText};
  margin-left: 10px;
`;
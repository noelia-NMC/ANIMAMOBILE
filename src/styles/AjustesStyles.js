import styled from 'styled-components/native';

export const Container = styled.View`
  flex: 1;
  background-color: ${({ dark }) => (dark ? '#0f172a' : '#f2f2f7')};
`;

export const Header = styled.View`
  padding: 18px;
  padding-top: 30px;
  flex-direction: row;
  align-items: center;
  background-color: ${({ dark }) => (dark ? '#111827' : '#ffffff')};
  border-bottom-width: 1px;
  border-bottom-color: ${({ dark }) => (dark ? '#1f2937' : '#e5e5e5')};
`;

export const BackButton = styled.TouchableOpacity`
  margin-right: 14px;
  padding: 6px;
`;

export const HeaderTitle = styled.Text`
  font-size: 20px;
  font-weight: bold;
  color: ${({ dark }) => (dark ? '#f9fafb' : '#333333')};
`;

export const Scroll = styled.ScrollView.attrs({
  contentContainerStyle: {
    paddingBottom: 40,
  },
})`
  flex: 1;
`;

export const Section = styled.View`
  margin-top: 25px;
`;

export const SectionTitle = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: ${({ dark }) => (dark ? '#94a3b8' : '#8e8e93')};
  margin-left: 18px;
  margin-bottom: 8px;
`;

export const SettingRow = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: 14px 18px;
  background-color: ${({ dark }) => (dark ? '#111827' : '#ffffff')};
  border-bottom-width: 1px;
  border-bottom-color: ${({ dark }) => (dark ? '#1f2937' : '#f0f0f0')};
  min-height: 58px;
`;

export const SettingIconContainer = styled.View`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  justify-content: center;
  align-items: center;
  margin-right: 15px;
  background-color: ${({ color }) => color || '#42a8a1'};
`;

export const SettingTextContainer = styled.View`
  flex: 1;
`;

export const SettingTitle = styled.Text`
  font-size: 16px;
  color: ${({ dark }) => (dark ? '#f9fafb' : '#000000')};
  font-weight: 600;
`;

export const SettingSubtitle = styled.Text`
  font-size: 13px;
  color: ${({ dark }) => (dark ? '#94a3b8' : '#888888')};
  margin-top: 3px;
  line-height: 18px;
`;

export const SettingAction = styled.View`
  justify-content: center;
  align-items: center;
`;

export const SegmentedSelector = styled.View`
  flex-direction: row;
  background-color: ${({ dark }) => (dark ? '#1f2937' : '#e9e9eb')};
  border-radius: 10px;
  padding: 3px;
`;

export const SegmentOption = styled.TouchableOpacity`
  padding: 6px 14px;
  border-radius: 8px;
  background-color: ${({ active, dark }) =>
    active ? (dark ? '#42a8a1' : '#ffffff') : 'transparent'};
`;

export const SegmentText = styled.Text`
  font-size: 14px;
  font-weight: 700;
  color: ${({ active, dark }) => {
    if (active && dark) return '#ffffff';
    if (active && !dark) return '#007aff';
    return dark ? '#cbd5e1' : '#3c3c43';
  }};
`;

export const VersionText = styled.Text`
  font-size: 16px;
  color: ${({ dark }) => (dark ? '#cbd5e1' : '#8e8e93')};
  font-weight: 600;
`;

export const LogoutButton = styled.TouchableOpacity`
  margin: 30px 18px;
  padding: 15px;
  background-color: ${({ dark }) => (dark ? '#111827' : '#ffffff')};
  border-radius: 12px;
  align-items: center;
  border-width: 1px;
  border-color: ${({ dark }) => (dark ? '#1f2937' : 'transparent')};
`;

export const LogoutButtonText = styled.Text`
  color: #ff3b30;
  font-size: 16px;
  font-weight: 700;
`;

export const TermsModalOverlay = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.45);
  justify-content: center;
  padding: 20px;
`;

export const TermsModalCard = styled.View`
  max-height: 82%;
  background-color: ${({ dark }) => (dark ? '#111827' : '#ffffff')};
  border-radius: 18px;
  overflow: hidden;
`;

export const TermsModalHeader = styled.View`
  padding: 16px 18px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${({ dark }) => (dark ? '#0f172a' : '#f8fafc')};
  border-bottom-width: 1px;
  border-bottom-color: ${({ dark }) => (dark ? '#1f2937' : '#e5e7eb')};
`;

export const TermsModalTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${({ dark }) => (dark ? '#f9fafb' : '#111827')};
`;

export const TermsModalContent = styled.ScrollView`
  padding: 18px;
`;

export const TermsText = styled.Text`
  font-size: 14px;
  line-height: 22px;
  color: ${({ dark }) => (dark ? '#e5e7eb' : '#374151')};
`;

export const TermsModalFooter = styled.View`
  padding: 16px 18px 18px 18px;
  border-top-width: 1px;
  border-top-color: ${({ dark }) => (dark ? '#1f2937' : '#e5e7eb')};
`;

export const TermsButton = styled.TouchableOpacity`
  background-color: #42a8a1;
  border-radius: 12px;
  padding: 14px;
  align-items: center;
`;

export const TermsButtonText = styled.Text`
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
`;
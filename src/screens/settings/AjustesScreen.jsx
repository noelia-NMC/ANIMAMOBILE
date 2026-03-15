import React, { useMemo, useState } from 'react';
import { Switch, Alert, Linking, Modal } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';

import {
  Container,
  Header,
  BackButton,
  HeaderTitle,
  Scroll,
  Section,
  SectionTitle,
  SettingRow,
  SettingIconContainer,
  SettingTextContainer,
  SettingTitle,
  SettingSubtitle,
  SettingAction,
  VersionText,
  LogoutButton,
  LogoutButtonText,
  SegmentedSelector,
  SegmentOption,
  SegmentText,
  TermsModalOverlay,
  TermsModalCard,
  TermsModalHeader,
  TermsModalTitle,
  TermsModalContent,
  TermsText,
  TermsModalFooter,
  TermsButton,
  TermsButtonText,
} from '../../styles/AjustesStyles';

const AjustesScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { settings, updateLanguage, updateNotification, updateTheme } = useSettings();

  const [termsVisible, setTermsVisible] = useState(false);

  const BRAND = 'ANIMA';
  const APP_VERSION = '1.0.0';
  const SUPPORT_EMAIL = 'anima.monitoreo.rescate@gmail.com';
  const isDark = settings.theme === 'dark';

  const termsText = useMemo(
    () =>
      t('settings.terms_placeholder_long', {
        brand: BRAND,
      }),
    [t]
  );

  const cerrarSesion = async () => {
    try {
      await AsyncStorage.multiRemove(['userToken', 'welcomeShown']);
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      Alert.alert(t('settings.error_alert'), t('settings.logout_error'));
    }
  };

  const confirmarCerrarSesion = () => {
    Alert.alert(
      t('settings.logout_confirm_title'),
      t('settings.logout_confirm_message'),
      [
        { text: t('settings.cancel'), style: 'cancel' },
        {
          text: t('settings.yes_logout'),
          onPress: cerrarSesion,
          style: 'destructive',
        },
      ]
    );
  };

  const contactSupport = () => {
    const subject = encodeURIComponent('[SOPORTE ANIMA] Ayuda con la app');
    const body = encodeURIComponent(
      `Hola equipo ANIMA,\n\nNecesito ayuda con la aplicación.\n\nDetalle del problema:\n- \n- \n- \n\nGracias.`
    );

    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`).catch(() =>
      Alert.alert(t('settings.error_alert'), t('settings.error_open_mail'))
    );
  };

  const proposeFeature = () => {
    const subject = encodeURIComponent('[PROPUESTA ANIMA] Nueva función para la app');
    const body = encodeURIComponent(
      `Hola equipo ANIMA,\n\nQuiero proponer una mejora para la app.\n\nIdea:\n- \n\n¿Para qué serviría?\n- \n\nGracias.`
    );

    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`).catch(() =>
      Alert.alert(t('settings.error_alert'), t('settings.error_open_mail'))
    );
  };

  const onToggleEventos = async (value) => {
    if (value === false) {
      Alert.alert(
        t('settings.event_reminders_disabled_title'),
        t('settings.event_reminders_disabled_message')
      );
    }
    await updateNotification('eventos', value);
  };

  const onToggleRescates = async (value) => {
    if (value === true) {
      Alert.alert(
        t('settings.rescues_alerts_title'),
        t('settings.rescues_alerts_message')
      );
    }
    await updateNotification('rescates', value);
  };

  return (
    <Container dark={isDark}>
      <Scroll showsVerticalScrollIndicator={false}>
        <Section>
          <SectionTitle dark={isDark}>{t('settings.notifications_section')}</SectionTitle>

          <SettingRow activeOpacity={1} dark={isDark}>
            <SettingIconContainer color="#007aff">
              <Ionicons name="calendar" size={20} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.event_reminders')}</SettingTitle>
              <SettingSubtitle dark={isDark}>
                {t('settings.event_reminders_subtitle')}
              </SettingSubtitle>
            </SettingTextContainer>
            <SettingAction>
              <Switch
                value={settings.notifications.eventos}
                onValueChange={onToggleEventos}
                trackColor={{ false: '#d1d1d6', true: '#34c759' }}
              />
            </SettingAction>
          </SettingRow>

          <SettingRow activeOpacity={1} dark={isDark}>
            <SettingIconContainer color="#5ac8fa">
              <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.new_rescues')}</SettingTitle>
              <SettingSubtitle dark={isDark}>
                {t('settings.new_rescues_subtitle')}
              </SettingSubtitle>
            </SettingTextContainer>
            <SettingAction>
              <Switch
                value={settings.notifications.rescates}
                onValueChange={onToggleRescates}
                trackColor={{ false: '#d1d1d6', true: '#34c759' }}
              />
            </SettingAction>
          </SettingRow>
        </Section>

        <Section>
          <SectionTitle dark={isDark}>{t('settings.preferences_section')}</SectionTitle>

          <SettingRow activeOpacity={1} dark={isDark}>
            <SettingIconContainer color="#333">
              <Ionicons name="language" size={20} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.language')}</SettingTitle>
              <SettingSubtitle dark={isDark}>
                {t('settings.language_subtitle')}
              </SettingSubtitle>
            </SettingTextContainer>
            <SettingAction>
              <SegmentedSelector dark={isDark}>
                <SegmentOption
                  active={settings.language === 'es'}
                  dark={isDark}
                  onPress={() => updateLanguage('es')}
                >
                  <SegmentText active={settings.language === 'es'} dark={isDark}>
                    ES
                  </SegmentText>
                </SegmentOption>
                <SegmentOption
                  active={settings.language === 'en'}
                  dark={isDark}
                  onPress={() => updateLanguage('en')}
                >
                  <SegmentText active={settings.language === 'en'} dark={isDark}>
                    EN
                  </SegmentText>
                </SegmentOption>
              </SegmentedSelector>
            </SettingAction>
          </SettingRow>

          <SettingRow activeOpacity={1} dark={isDark}>
            <SettingIconContainer color="#8b5cf6">
              <Ionicons name="moon" size={20} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.appearance')}</SettingTitle>
              <SettingSubtitle dark={isDark}>
                {t('settings.appearance_subtitle_real')}
              </SettingSubtitle>
            </SettingTextContainer>
            <SettingAction>
              <SegmentedSelector dark={isDark}>
                <SegmentOption
                  active={settings.theme === 'light'}
                  dark={isDark}
                  onPress={() => updateTheme('light')}
                >
                  <SegmentText active={settings.theme === 'light'} dark={isDark}>
                    {t('settings.light_mode_short')}
                  </SegmentText>
                </SegmentOption>
                <SegmentOption
                  active={settings.theme === 'dark'}
                  dark={isDark}
                  onPress={() => updateTheme('dark')}
                >
                  <SegmentText active={settings.theme === 'dark'} dark={isDark}>
                    {t('settings.dark_mode_short')}
                  </SegmentText>
                </SegmentOption>
              </SegmentedSelector>
            </SettingAction>
          </SettingRow>
        </Section>

        <Section>
          <SectionTitle dark={isDark}>{t('settings.community_section')}</SectionTitle>

          <SettingRow onPress={contactSupport} dark={isDark}>
            <SettingIconContainer color="#34c759">
              <Ionicons name="mail-outline" size={18} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.contact_support')}</SettingTitle>
              <SettingSubtitle dark={isDark}>{SUPPORT_EMAIL}</SettingSubtitle>
            </SettingTextContainer>
          </SettingRow>

          <SettingRow onPress={proposeFeature} dark={isDark}>
            <SettingIconContainer color="#ffcc00">
              <Ionicons name="bulb-outline" size={20} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.propose_feature')}</SettingTitle>
              <SettingSubtitle dark={isDark}>
                {t('settings.propose_feature_subtitle')}
              </SettingSubtitle>
            </SettingTextContainer>
          </SettingRow>
        </Section>

        <Section>
          <SectionTitle dark={isDark}>{t('settings.about_section')}</SectionTitle>

          <SettingRow onPress={() => setTermsVisible(true)} dark={isDark}>
            <SettingIconContainer color="#a0aec0">
              <Ionicons name="document-text-outline" size={20} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.terms_conditions')}</SettingTitle>
              <SettingSubtitle dark={isDark}>
                {t('settings.terms_conditions_subtitle')}
              </SettingSubtitle>
            </SettingTextContainer>
            <SettingAction>
              <Ionicons
                name="chevron-forward"
                size={22}
                color={isDark ? '#94a3b8' : '#c7c7cc'}
              />
            </SettingAction>
          </SettingRow>

          <SettingRow activeOpacity={1} dark={isDark}>
            <SettingIconContainer color="#333">
              <FontAwesome5 name="code-branch" size={16} color="#fff" />
            </SettingIconContainer>
            <SettingTextContainer>
              <SettingTitle dark={isDark}>{t('settings.app_version')}</SettingTitle>
              <SettingSubtitle dark={isDark}>{BRAND}</SettingSubtitle>
            </SettingTextContainer>
            <SettingAction>
              <VersionText dark={isDark}>{APP_VERSION}</VersionText>
            </SettingAction>
          </SettingRow>
        </Section>

        <LogoutButton onPress={confirmarCerrarSesion} dark={isDark}>
          <LogoutButtonText>{t('settings.logout_button')}</LogoutButtonText>
        </LogoutButton>
      </Scroll>

      <Modal
        visible={termsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTermsVisible(false)}
      >
        <TermsModalOverlay>
          <TermsModalCard dark={isDark}>
            <TermsModalHeader dark={isDark}>
              <TermsModalTitle dark={isDark}>
                {t('settings.terms_conditions')}
              </TermsModalTitle>

              <BackButton onPress={() => setTermsVisible(false)}>
                <Ionicons
                  name="close"
                  size={22}
                  color={isDark ? '#f9fafb' : '#111827'}
                />
              </BackButton>
            </TermsModalHeader>

            <TermsModalContent>
              <TermsText dark={isDark}>{termsText}</TermsText>
            </TermsModalContent>

            <TermsModalFooter dark={isDark}>
              <TermsButton onPress={() => setTermsVisible(false)}>
                <TermsButtonText>{t('settings.close')}</TermsButtonText>
              </TermsButton>
            </TermsModalFooter>
          </TermsModalCard>
        </TermsModalOverlay>
      </Modal>
    </Container>
  );
};

export default AjustesScreen;
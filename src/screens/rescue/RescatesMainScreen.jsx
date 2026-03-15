import React, { useEffect, useState, useMemo } from 'react';
import { StatusBar, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';
import { getMiPerfilUsuario } from '../../services/userService';

import RescatesActivosTab from './mini/RescatesActivosTab';
import RescatesEnProcesoTab from './mini/RescatesEnProcesoTab';
import RescatesFinalizadosTab from './mini/RescatesFinalizadosTab';
import MisRescatesTab from './mini/MisRescatesTab';

import {
  Container,
  Header,
  HeaderContent,
  BackButton,
  HeaderTitleContainer,
  HeaderTitle,
  HeaderSubtitle,
  MiniNavContainer,
  MiniNavButton,
  MiniNavText,
  MiniNavIndicator,
  ContentContainer,
  NavigationButton,
} from '../../styles/RescatesStyles';

const RescatesMainScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';

  const TABS = useMemo(
    () => [
      { key: 'activos', title: t('rescues.center.tabs.active'), icon: 'alert-circle-outline' },
      { key: 'proceso', title: t('rescues.center.tabs.in_progress'), icon: 'time-outline' },
      { key: 'finalizados', title: t('rescues.center.tabs.finished'), icon: 'checkmark-circle-outline' },
      { key: 'mis', title: t('rescues.center.tabs.mine'), icon: 'person-outline' },
    ],
    [t]
  );

  const [activeTab, setActiveTab] = useState(0);
  const [showMapView, setShowMapView] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    StatusBar.setBarStyle('light-content', true);
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(isDark ? '#111827' : '#3a9e97', true);
    }

    return () => {
      StatusBar.setBarStyle(isDark ? 'light-content' : 'default', true);
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor(isDark ? '#0f172a' : '#ffffff', true);
      }
    };
  }, [isDark]);

  useEffect(() => {
    getMiPerfilUsuario()
      .then((perfil) => setUserProfile(perfil || null))
      .catch(() => setUserProfile(null));
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <RescatesActivosTab
            navigation={navigation}
            userProfile={userProfile}
            showMapView={showMapView}
          />
        );
      case 1:
        return <RescatesEnProcesoTab navigation={navigation} userProfile={userProfile} />;
      case 2:
        return <RescatesFinalizadosTab navigation={navigation} userProfile={userProfile} />;
      case 3:
        return <MisRescatesTab navigation={navigation} userProfile={userProfile} />;
      default:
        return null;
    }
  };

  const isMapTab = activeTab === 0 && showMapView;

  return (
    <Container dark={isDark}>
      <Header dark={isDark}>
        <HeaderContent>
          <BackButton onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#ffffff" />
          </BackButton>

          <HeaderTitleContainer>
            <HeaderTitle>{t('rescues.center.title')}</HeaderTitle>
            <HeaderSubtitle>{t('rescues.center.subtitle')}</HeaderSubtitle>
          </HeaderTitleContainer>

          {activeTab === 0 && (
            <NavigationButton
              dark={isDark}
              onPress={() => setShowMapView((prev) => !prev)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 8,
                backgroundColor: 'rgba(255,255,255,0.18)',
                borderRadius: 12,
                borderWidth: 0,
              }}
            >
              <Ionicons
                name={showMapView ? 'list' : 'map'}
                size={17}
                color="#ffffff"
                style={{ marginRight: 5 }}
              />
              <HeaderSubtitle
                style={{
                  margin: 0,
                  fontSize: 11,
                  fontWeight: '700',
                  color: '#ffffff',
                }}
              >
              </HeaderSubtitle>
            </NavigationButton>
          )}
        </HeaderContent>
      </Header>

      <MiniNavContainer dark={isDark}>
        {TABS.map((tab, index) => (
          <MiniNavButton
            key={tab.key}
            active={activeTab === index}
            dark={isDark}
            onPress={() => setActiveTab(index)}
          >
            <Ionicons
              name={tab.icon}
              size={17}
              color={activeTab === index ? '#ffffff' : isDark ? '#cbd5e1' : '#3a9e97'}
            />
            <MiniNavText active={activeTab === index} dark={isDark}>
              {tab.title}
            </MiniNavText>
            {activeTab === index && <MiniNavIndicator />}
          </MiniNavButton>
        ))}
      </MiniNavContainer>

      {isMapTab ? (
        renderTabContent()
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <ContentContainer dark={isDark}>{renderTabContent()}</ContentContainer>
        </ScrollView>
      )}
    </Container>
  );
};

export default RescatesMainScreen;
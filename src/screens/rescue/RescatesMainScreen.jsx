import React, { useEffect, useState } from 'react';
import { StatusBar, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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

const TABS = [
  { key: 'activos',     title: 'Activos',     icon: 'alert-circle-outline'    },
  { key: 'proceso',     title: 'En proceso',  icon: 'time-outline'            },
  { key: 'finalizados', title: 'Finalizados', icon: 'checkmark-circle-outline' },
  { key: 'mis',         title: 'Mis rescates', icon: 'person-outline'         },
];

const RescatesMainScreen = ({ navigation }) => {
  const [activeTab, setActiveTab]     = useState(0);
  const [showMapView, setShowMapView] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  /* ─── Status bar ─────────────────────────────────────────── */
  useEffect(() => {
    StatusBar.setBarStyle('light-content', true);
    if (Platform.OS === 'android') StatusBar.setBackgroundColor('#3a9e97', true);

    return () => {
      StatusBar.setBarStyle('default', true);
      if (Platform.OS === 'android') StatusBar.setBackgroundColor('#ffffff', true);
    };
  }, []);

  /* ─── Load user profile ──────────────────────────────────── */
  useEffect(() => {
    getMiPerfilUsuario()
      .then(perfil => setUserProfile(perfil || null))
      .catch(() => setUserProfile(null));
  }, []);

  /* ─── Tab content ────────────────────────────────────────── */
  const renderTabContent = () => {
    switch (activeTab) {
      case 0: return <RescatesActivosTab     navigation={navigation} userProfile={userProfile} showMapView={showMapView} />;
      case 1: return <RescatesEnProcesoTab   navigation={navigation} userProfile={userProfile} />;
      case 2: return <RescatesFinalizadosTab navigation={navigation} userProfile={userProfile} />;
      case 3: return <MisRescatesTab         navigation={navigation} userProfile={userProfile} />;
      default: return null;
    }
  };

  const isMapTab = activeTab === 0 && showMapView;

  return (
    <Container>
      <Header>
        <HeaderContent>
          <BackButton onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#ffffff" />
          </BackButton>

          <HeaderTitleContainer>
            <HeaderTitle>Centro de Rescates</HeaderTitle>
            <HeaderSubtitle>Ayuda, seguimiento y comunidad</HeaderSubtitle>
          </HeaderTitleContainer>

          {activeTab === 0 && (
            <NavigationButton
              onPress={() => setShowMapView(prev => !prev)}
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
              <HeaderSubtitle style={{ margin: 0, fontSize: 11, fontWeight: '700', color: '#ffffff' }}>
                {showMapView ? 'Ver lista' : 'Ver mapa'}
              </HeaderSubtitle>
            </NavigationButton>
          )}
        </HeaderContent>
      </Header>

      <MiniNavContainer>
        {TABS.map((tab, index) => (
          <MiniNavButton
            key={tab.key}
            active={activeTab === index}
            onPress={() => setActiveTab(index)}
          >
            <Ionicons
              name={tab.icon}
              size={17}
              color={activeTab === index ? '#ffffff' : '#3a9e97'}
            />
            <MiniNavText active={activeTab === index}>{tab.title}</MiniNavText>
            {activeTab === index && <MiniNavIndicator />}
          </MiniNavButton>
        ))}
      </MiniNavContainer>

      {isMapTab ? (
        renderTabContent()
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <ContentContainer>{renderTabContent()}</ContentContainer>
        </ScrollView>
      )}
    </Container>
  );
};

export default RescatesMainScreen;
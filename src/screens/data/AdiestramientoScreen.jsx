// 📁 src/screens/AdiestramientoScreen.jsx

import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  Text,
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  UIManager,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { getMisPerfiles } from '../../services/perfilMascotaService';
import { useSettings } from '../../context/SettingsContext';

import {
  Container, Content, SectionTitle,
  CarouselContainer, CardContainer, CardImageBackground, GradientOverlay, TextContainer,
  CardTitle, CardDescription, PaginationContainer, PaginationDot, CenteredContainer,
  AccordionContainer, AccordionItem, AccordionHeader, AccordionTitle, AccordionBody,
  ProTipContainer, ProTipText,
  StepContainer, StepNumberCircle, StepNumberText, StepText,
} from '../../styles/AdiestramientoStyles';

import { determinarTipoMascota } from './adiestramientoData';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const AdiestramientoScreen = ({ navigation, route }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings?.theme === 'dark';

  const [perfilMascota, setPerfilMascota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedId, setExpandedId] = useState(null);

  const [scrollVerticalHabilitado, setScrollVerticalHabilitado] = useState(true);

  const carouselRef = useRef(null);

  const { width: screenWidth } = Dimensions.get('window');
  const CARD_WIDTH = useMemo(() => Math.round(screenWidth * 0.8), [screenWidth]);
  const CARD_GAP = 15;
  const SNAP_INTERVAL = useMemo(() => CARD_WIDTH + CARD_GAP, [CARD_WIDTH]);

  const bloquearGestosNavegacion = useCallback((enabled) => {
    navigation.setOptions?.({ gestureEnabled: enabled });

    let parent = navigation.getParent?.();
    while (parent) {
      parent.setOptions?.({
        swipeEnabled: enabled,
        gestureEnabled: enabled,
      });
      parent = parent.getParent?.();
    }
  }, [navigation]);

  const cargarPerfil = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const perfilParam = route?.params?.perfilMascota;
      if (perfilParam?.id) {
        setPerfilMascota(perfilParam);
        return;
      }

      const misPerfiles = await getMisPerfiles();

      if (!misPerfiles || misPerfiles.length === 0) {
        setError(t('adiestramiento.alerts.noPetProfileFound'));
        Alert.alert(
          t('adiestramiento.alerts.noPetTitle'),
          t('adiestramiento.alerts.noPetMessage'),
          [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
        );
        setPerfilMascota(null);
        return;
      }

      const perfilIdParam = route?.params?.perfilId;
      if (perfilIdParam) {
        const encontrado = misPerfiles.find(p => String(p.id) === String(perfilIdParam));
        if (encontrado) {
          setPerfilMascota(encontrado);
          return;
        }
      }

      const ultimoIdActivo = await AsyncStorage.getItem('perfilActivoId');
      if (ultimoIdActivo) {
        const perfilGuardado = misPerfiles.find(p => String(p.id) === String(ultimoIdActivo));
        if (perfilGuardado) {
          setPerfilMascota(perfilGuardado);
          return;
        }
      }

      setPerfilMascota(misPerfiles[0]);
    } catch (err) {
      console.error('Error cargando perfil:', err);
      setError(t('adiestramiento.alerts.loadError'));
      setPerfilMascota(null);
    } finally {
      setLoading(false);
    }
  }, [navigation, route?.params, t]);

  useFocusEffect(
    useCallback(() => {
      bloquearGestosNavegacion(false);
      cargarPerfil();

      return () => {
        bloquearGestosNavegacion(true);
      };
    }, [bloquearGestosNavegacion, cargarPerfil])
  );

  const toggleAccordion = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  const handleMomentumEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SNAP_INTERVAL);
    setActiveIndex(index);
  };

  const onCarouselTouchStart = () => setScrollVerticalHabilitado(false);
  const onCarouselTouchEnd = () => setScrollVerticalHabilitado(true);

  if (loading) {
    return (
      <CenteredContainer $isDark={isDark}>
        <ActivityIndicator size="large" color="#42a8a1" />
        <Text style={{ marginTop: 10, color: isDark ? '#94a3b8' : '#888' }}>
          {t('adiestramiento.loading')}
        </Text>
      </CenteredContainer>
    );
  }

  if (error || !perfilMascota) {
    return (
      <CenteredContainer $isDark={isDark}>
        <Ionicons name="alert-circle-outline" size={60} color="#f00" />
        <Text
          style={{
            color: isDark ? '#fca5a5' : 'red',
            textAlign: 'center',
            marginTop: 15,
            fontSize: 16
          }}
        >
          {error || t('adiestramiento.alerts.noPetProfileToShow')}
        </Text>
      </CenteredContainer>
    );
  }

  const { tipo, data, emoji } = determinarTipoMascota(perfilMascota.especie);

  return (
    <Container $isDark={isDark}>
      <Content scrollEnabled={scrollVerticalHabilitado}>
        {tipo === 'desconocido' && (
          <Text
            style={{
              textAlign: 'center',
              color: isDark ? '#f1f5f9' : '#666',
              fontSize: 14,
              margin: 20,
              backgroundColor: isDark ? '#3f3320' : '#fff3cd',
              padding: 15,
              borderRadius: 8,
              borderLeftWidth: 4,
              borderLeftColor: '#ffc107'
            }}
          >
            {t('adiestramiento.unknownSpeciesMessage', { especie: perfilMascota.especie })}
          </Text>
        )}

        <SectionTitle $isDark={isDark}>
          {emoji} {t('adiestramiento.tipsTitle', { tipo })}
        </SectionTitle>

        <CarouselContainer
          ref={carouselRef}
          onMomentumScrollEnd={handleMomentumEnd}
          scrollEventThrottle={16}
          onTouchStart={onCarouselTouchStart}
          onTouchEnd={onCarouselTouchEnd}
          onScrollBeginDrag={onCarouselTouchStart}
          onScrollEndDrag={onCarouselTouchEnd}
        >
          {data.consejos.map((item) => (
            <CardContainer key={item.id} $isDark={isDark}>
              <CardImageBackground source={{ uri: item.image }} resizeMode="cover">
                <GradientOverlay />
                <TextContainer>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </TextContainer>
              </CardImageBackground>
            </CardContainer>
          ))}
        </CarouselContainer>

        <PaginationContainer>
          {data.consejos.map((_, index) => (
            <PaginationDot key={`dot-${index}`} active={index === activeIndex} />
          ))}
        </PaginationContainer>

        <SectionTitle $isDark={isDark}>
          {t('adiestramiento.tutorialsTitle')}
        </SectionTitle>

        <AccordionContainer>
          {data.tutoriales.map((item) => (
            <AccordionItem key={item.id} $isDark={isDark}>
              <AccordionHeader $isDark={isDark} onPress={() => toggleAccordion(item.id)}>
                <FontAwesome5 name={item.icon} size={20} color="#42a8a1" solid />
                <AccordionTitle $isDark={isDark}>{item.title}</AccordionTitle>
                <Ionicons
                  name={expandedId === item.id ? 'chevron-up-outline' : 'chevron-down-outline'}
                  size={24}
                  color={isDark ? '#94a3b8' : '#555'}
                />
              </AccordionHeader>

              {expandedId === item.id && (
                <AccordionBody>
                  {item.pro_tip && (
                    <ProTipContainer $isDark={isDark}>
                      <FontAwesome5 name="lightbulb" size={18} color={isDark ? '#8ae0db' : '#2b615d'} solid />
                      <ProTipText $isDark={isDark}>{item.pro_tip}</ProTipText>
                    </ProTipContainer>
                  )}

                  {item.steps.map((step, index) => (
                    <StepContainer key={`${item.id}-step-${index}`}>
                      <StepNumberCircle>
                        <StepNumberText>{index + 1}</StepNumberText>
                      </StepNumberCircle>
                      <StepText $isDark={isDark}>{step}</StepText>
                    </StepContainer>
                  ))}
                </AccordionBody>
              )}
            </AccordionItem>
          ))}
        </AccordionContainer>

        <Text
          style={{
            textAlign: 'center',
            color: isDark ? '#94a3b8' : '#888',
            fontSize: 12,
            margin: 20,
            fontStyle: 'italic'
          }}
        >
          {t('adiestramiento.footerTip')}
        </Text>
      </Content>
    </Container>
  );
};

export default AdiestramientoScreen;
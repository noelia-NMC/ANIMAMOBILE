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

import { getMisPerfiles } from '../../services/perfilMascotaService';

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
    // enabled=false => bloquear gestos de navegación
    navigation.setOptions?.({ gestureEnabled: enabled });

    let parent = navigation.getParent?.();
    while (parent) {
      parent.setOptions?.({
        swipeEnabled: enabled,     // drawer
        gestureEnabled: enabled,   // stack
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
        setError("No se encontró un perfil de mascota.");
        Alert.alert("Sin Mascota", "Registra una mascota para ver los consejos.", [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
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
      setError("No se pudo cargar la información.");
      setPerfilMascota(null);
    } finally {
      setLoading(false);
    }
  }, [navigation, route?.params]);

  useFocusEffect(
    useCallback(() => {
      // bloquea gestos de navegación SOLO aquí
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

  // ✅ esto hace que SOLO se mueva el carrusel (y la pantalla no se arrastre)
  const onCarouselTouchStart = () => setScrollVerticalHabilitado(false);
  const onCarouselTouchEnd = () => setScrollVerticalHabilitado(true);

  if (loading) {
    return (
      <CenteredContainer>
        <ActivityIndicator size="large" color="#42a8a1" />
        <Text style={{ marginTop: 10, color: '#888' }}>Preparando todo para tu mascota...</Text>
      </CenteredContainer>
    );
  }

  if (error || !perfilMascota) {
    return (
      <CenteredContainer>
        <Ionicons name="alert-circle-outline" size={60} color="#f00" />
        <Text style={{ color: 'red', textAlign: 'center', marginTop: 15, fontSize: 16 }}>
          {error || 'No hay perfil de mascota para mostrar.'}
        </Text>
      </CenteredContainer>
    );
  }

  const { tipo, data, emoji } = determinarTipoMascota(perfilMascota.especie);

  return (
    <Container>
      {/* ✅ clave: controlamos el scroll vertical */}
      <Content scrollEnabled={scrollVerticalHabilitado}>
        {tipo === 'desconocido' && (
          <Text style={{
            textAlign: 'center', color: '#666', fontSize: 14, margin: 20,
            backgroundColor: '#fff3cd', padding: 15, borderRadius: 8,
            borderLeftWidth: 4, borderLeftColor: '#ffc107'
          }}>
            ⚠️ No se pudo identificar la especie "{perfilMascota.especie}". Mostrando consejos generales.
          </Text>
        )}

        <SectionTitle>{emoji} Consejos de convivencia para tu {tipo}</SectionTitle>

        {/* ✅ Carrusel: se mueve SOLO aquí */}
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
            <CardContainer key={item.id}>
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

        <SectionTitle>📚 Tutoriales de adiestramiento</SectionTitle>

        <AccordionContainer>
          {data.tutoriales.map((item) => (
            <AccordionItem key={item.id}>
              <AccordionHeader onPress={() => toggleAccordion(item.id)}>
                <FontAwesome5 name={item.icon} size={20} color="#42a8a1" solid />
                <AccordionTitle>{item.title}</AccordionTitle>
                <Ionicons
                  name={expandedId === item.id ? 'chevron-up-outline' : 'chevron-down-outline'}
                  size={24}
                  color="#555"
                />
              </AccordionHeader>

              {expandedId === item.id && (
                <AccordionBody>
                  {item.pro_tip && (
                    <ProTipContainer>
                      <FontAwesome5 name="lightbulb" size={18} color="#2b615d" solid />
                      <ProTipText>{item.pro_tip}</ProTipText>
                    </ProTipContainer>
                  )}

                  {item.steps.map((step, index) => (
                    <StepContainer key={`${item.id}-step-${index}`}>
                      <StepNumberCircle>
                        <StepNumberText>{index + 1}</StepNumberText>
                      </StepNumberCircle>
                      <StepText>{step}</StepText>
                    </StepContainer>
                  ))}
                </AccordionBody>
              )}
            </AccordionItem>
          ))}
        </AccordionContainer>

        <Text style={{
          textAlign: 'center', color: '#888', fontSize: 12, margin: 20, fontStyle: 'italic'
        }}>
          🎯 Recuerda: la paciencia y el refuerzo positivo son clave para un buen adiestramiento.
        </Text>
      </Content>
    </Container>
  );
};

export default AdiestramientoScreen;


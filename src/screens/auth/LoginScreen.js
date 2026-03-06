import React, { useState, useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  Keyboard,
  TouchableWithoutFeedback,
  ScrollView,
  Dimensions,
  View,
  BackHandler,
  Platform,
  Modal,
} from 'react-native';
import { loginUsuario } from '../../services/loginServices';
import { Ionicons } from '@expo/vector-icons';
import ANIMA from '../../assets/ANIMA.png';
import { useAuth } from '../../context/AuthContext';

import {
  Container,
  GradientBackground,
  LogoContainer,
  Logo,
  Subtitle,
  FormContainer,
  InputContainer,
  Input,
  IconContainer,
  Button,
  ButtonText,
  LinkText,
  InputLabel,
  ForgotPasswordText,
  LoadingSpinner,
  DecorativeElement,
  GuestInfoBox,
  GuestInfoTitle,
  GuestInfoText,
  GuestButton,
  GuestButtonText,
  ModalOverlay,
  ModalCard,
  ModalTitle,
  ModalDescription,
  SecondaryButton,
  SecondaryButtonText,
} from '../../styles/LoginStyles';

import { Asset } from 'expo-asset';

const { height: screenHeight } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
  const { login, loginAsGuest } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [guestName, setGuestName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [guestModalVisible, setGuestModalVisible] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  const logoOpacity = useRef(new Animated.Value(1)).current;
  const formTranslateY = useRef(new Animated.Value(0)).current;

  const scrollViewRef = useRef(null);

  useEffect(() => {
    Asset.loadAsync([ANIMA]).catch(() => {});
  }, []);

  useEffect(() => {
    const backAction = () => {
      Alert.alert('Salir de ANIMA', '¿Estás seguro que quieres salir de la aplicación?', [
        { text: 'Cancelar', onPress: () => null, style: 'cancel' },
        { text: 'Salir', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    };

    const backHandler =
      Platform.OS === 'android'
        ? BackHandler.addEventListener('hardwareBackPress', backAction)
        : null;

    const animationSequence = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }),
    ]);

    const floatingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    );

    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);

      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(formTranslateY, {
          toValue: -30,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 60, animated: true });
      }, 150);
    });

    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);

      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(formTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
    });

    animationSequence.start();
    floatingAnimation.start();

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
      if (backHandler) backHandler.remove();
    };
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    try {
      setLoading(true);

      const response = await loginUsuario(email.trim(), password.trim());

      const token = response?.data?.token;
      const userData =
        response?.data?.user ||
        response?.data?.usuario ||
        response?.data?.data ||
        {
          email: email.trim(),
        };

      if (!token) {
        throw new Error('No se recibió token en el login');
      }

      await login(userData, token);

      Alert.alert('Éxito', 'Inicio de sesión exitoso');

      navigation.reset({
        index: 0,
        routes: [{ name: 'MainDrawer', params: { screen: 'Inicio' } }],
      });
    } catch (error) {
      console.error('Error login:', error?.response?.data || error?.message);
      Alert.alert(
        'Error',
        error?.response?.data?.message || error?.message || 'Fallo en el servidor'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    if (!guestName.trim()) {
      Alert.alert('Nombre requerido', 'Por favor escribe tu nombre para entrar en modo rescate.');
      return;
    }

    try {
      setLoading(true);

      await loginAsGuest(guestName.trim());

      setGuestModalVisible(false);
      setGuestName('');

      Alert.alert(
        'Bienvenido',
        'Entraste en modo rescate. Ahora podrás ayudar a reportar y visualizar animalitos.'
      );

      navigation.reset({
        index: 0,
        routes: [{ name: 'MainDrawer', params: { screen: 'Inicio' } }],
      });
    } catch (error) {
      console.error('Error en login invitado:', error);
      Alert.alert('Error', 'No se pudo ingresar en modo rescate.');
    } finally {
      setLoading(false);
    }
  };

  const toggleShowPassword = () => setShowPassword((prev) => !prev);

  const navigateToRegister = () => {
    navigation.replace('Register');
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <Container>
        <GradientBackground
          colors={['#239089', '#3AAFA8', '#5DC1B9', '#86D7D0', '#B3ECE6']}
          locations={[0, 0.25, 0.5, 0.75, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <ScrollView
            ref={scrollViewRef}
            style={{ flex: 1, width: '100%' }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: keyboardVisible ? 'flex-start' : 'center',
              paddingHorizontal: 15,
              paddingVertical: keyboardVisible ? 30 : 40,
              paddingBottom: keyboardVisible ? 20 : 40,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={true}
            overScrollMode="auto"
            keyboardDismissMode="interactive"
          >
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
                width: '100%',
                marginTop: keyboardVisible ? 60 : 0,
              }}
            >
              <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}>
                <Animated.View
                  style={{
                    opacity: logoOpacity,
                    height: keyboardVisible ? 0 : 'auto',
                    overflow: 'hidden',
                  }}
                >
                  <LogoContainer>
                    <DecorativeElement />
                    <Logo
                      source={ANIMA}
                      resizeMode="contain"
                      fadeDuration={0}
                      style={{
                        width: 280,
                        height: 280,
                        top: -10,
                      }}
                    />
                    <Subtitle>Cuidando a tus compañeros peludos</Subtitle>
                  </LogoContainer>
                </Animated.View>

                <Animated.View style={{ transform: [{ translateY: formTranslateY }] }}>
                  <FormContainer
                    style={{
                      width: '100%',
                      paddingHorizontal: 24,
                      marginTop: keyboardVisible ? 10 : 0,
                    }}
                  >

                    <InputLabel>Correo electrónico</InputLabel>
                    <InputContainer focused={email.length > 0}>
                      <IconContainer>
                        <Ionicons name="mail-outline" size={18} color="#5dc1b9" />
                      </IconContainer>
                      <Input
                        placeholder="tu@correo.com"
                        placeholderTextColor="rgba(93, 193, 185, 0.6)"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                        returnKeyType="next"
                      />
                    </InputContainer>

                    <InputLabel>Contraseña</InputLabel>
                    <InputContainer focused={password.length > 0}>
                      <IconContainer>
                        <Ionicons name="lock-closed-outline" size={18} color="#5dc1b9" />
                      </IconContainer>

                      <Input
                        placeholder="Tu contraseña"
                        placeholderTextColor="rgba(93, 193, 185, 0.6)"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                        returnKeyType="done"
                        onSubmitEditing={handleLogin}
                      />

                      <TouchableWithoutFeedback onPress={toggleShowPassword}>
                        <IconContainer>
                          <Ionicons
                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                            size={18}
                            color="#5dc1b9"
                          />
                        </IconContainer>
                      </TouchableWithoutFeedback>
                    </InputContainer>

                    <ForgotPasswordText onPress={handleForgotPassword}>
                      ¿Olvidaste tu contraseña?
                    </ForgotPasswordText>

                    <Button onPress={handleLogin} disabled={loading} activeOpacity={0.8}>
                      {loading ? (
                        <LoadingSpinner>
                          <Ionicons name="sync" size={20} color="#ffffff" />
                        </LoadingSpinner>
                      ) : (
                        <>
                          <ButtonText>Iniciar sesión</ButtonText>
                          <Ionicons
                            name="arrow-forward"
                            size={18}
                            color="#ffffff"
                            style={{ marginLeft: 8 }}
                          />
                        </>
                      )}
                    </Button>

                    <GuestButton
                      onPress={() => setGuestModalVisible(true)}
                      disabled={loading}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="heart-circle-outline" size={20} color="#239089" />
                      <GuestButtonText>Ingresar sin cuenta</GuestButtonText>
                    </GuestButton>

                    <LinkText onPress={navigateToRegister}>
                      ¿No tienes cuenta? <LinkText bold>Regístrate aquí</LinkText>
                    </LinkText>
                  </FormContainer>
                </Animated.View>
              </View>
            </Animated.View>
          </ScrollView>

          <Modal
            visible={guestModalVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setGuestModalVisible(false)}
          >
            <ModalOverlay activeOpacity={1}>
              <TouchableWithoutFeedback>
                <ModalCard>
                  <ModalTitle>Ingresar en modo rescate</ModalTitle>
                  <ModalDescription>
                    No necesitas cuenta. Solo escribe tu nombre y podrás entrar para ayudar a reportar y visualizar animalitos.
                  </ModalDescription>

                  <InputLabel>Tu nombre</InputLabel>
                  <InputContainer focused={guestName.length > 0}>
                    <IconContainer>
                      <Ionicons name="person-outline" size={18} color="#5dc1b9" />
                    </IconContainer>
                    <Input
                      placeholder="Ej: Noelia Morato"
                      placeholderTextColor="rgba(93, 193, 185, 0.6)"
                      value={guestName}
                      onChangeText={setGuestName}
                      editable={!loading}
                      returnKeyType="done"
                      onSubmitEditing={handleGuestLogin}
                    />
                  </InputContainer>

                  <Button onPress={handleGuestLogin} disabled={loading} activeOpacity={0.8}>
                    {loading ? (
                      <LoadingSpinner>
                        <Ionicons name="sync" size={20} color="#ffffff" />
                      </LoadingSpinner>
                    ) : (
                      <>
                        <ButtonText>Entrar a rescatar</ButtonText>
                        <Ionicons
                          name="paw-outline"
                          size={18}
                          color="#ffffff"
                          style={{ marginLeft: 8 }}
                        />
                      </>
                    )}
                  </Button>

                  <SecondaryButton
                    onPress={() => {
                      if (!loading) {
                        setGuestModalVisible(false);
                        setGuestName('');
                      }
                    }}
                    activeOpacity={0.85}
                  >
                    <SecondaryButtonText>Cancelar</SecondaryButtonText>
                  </SecondaryButton>
                </ModalCard>
              </TouchableWithoutFeedback>
            </ModalOverlay>
          </Modal>
        </GradientBackground>
      </Container>
    </TouchableWithoutFeedback>
  );
};

export default LoginScreen;
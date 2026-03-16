import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { forgotPassword } from '../../services/passwordResetService';

import {
  Container,
  GradientBackground,
  FormContainer,
  InputLabel,
  InputContainer,
  Input,
  IconContainer,
  Button,
  ButtonText,
  LinkText,
} from '../../styles/LoginStyles';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const keyboardShow = Keyboard.addListener(showEvent, (e) => {
      const keyboardHeight = e?.endCoordinates?.height || 0;

      Animated.timing(translateY, {
        toValue: -(keyboardHeight * 0.35 + 40),
        duration: Platform.OS === 'ios' ? 250 : 220,
        useNativeDriver: true,
      }).start();
    });

    const keyboardHide = Keyboard.addListener(hideEvent, () => {
      Animated.timing(translateY, {
        toValue: 0,
        duration: Platform.OS === 'ios' ? 250 : 220,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      keyboardShow.remove();
      keyboardHide.remove();
    };
  }, [translateY]);

  const handleSendCode = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Ingresa tu correo');
      return;
    }

    try {
      setLoading(true);
      await forgotPassword(email.trim());

      Alert.alert(
        'Listo',
        'Si el correo existe, te llegará un código. Revisa tu bandeja y spam.'
      );

      navigation.navigate('ResetPassword', { email: email.trim() });
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'No se pudo enviar el código');
    } finally {
      setLoading(false);
    }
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
            style={{ width: '100%' }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              width: '100%',
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Animated.View
              style={{
                width: '100%',
                transform: [{ translateY }],
              }}
            >
              <FormContainer
                style={{
                  marginTop: 40,
                  width: '100%',
                  maxWidth: 420,
                  alignSelf: 'center',
                }}
              >
                <InputLabel>Recuperar contraseña</InputLabel>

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
                    returnKeyType="done"
                    onSubmitEditing={handleSendCode}
                  />
                </InputContainer>

                <Button onPress={handleSendCode} disabled={loading} activeOpacity={0.8}>
                  <ButtonText>{loading ? 'Enviando...' : 'Enviar código'}</ButtonText>
                  <Ionicons
                    name="send-outline"
                    size={18}
                    color="#ffffff"
                    style={{ marginLeft: 8 }}
                  />
                </Button>

                <LinkText onPress={() => navigation.goBack()}>
                  Volver al login
                </LinkText>
              </FormContainer>
            </Animated.View>
          </ScrollView>
        </GradientBackground>
      </Container>
    </TouchableWithoutFeedback>
  );
};

export default ForgotPasswordScreen;
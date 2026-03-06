import React, { useState } from 'react';
import { Alert, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resetPassword } from '../../services/passwordResetService';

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

const ResetPasswordScreen = ({ route, navigation }) => {
  const initialEmail = route?.params?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim() || !code.trim() || !newPassword.trim() || !confirm.trim()) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }

    if (newPassword !== confirm) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      setLoading(true);
      await resetPassword(email.trim(), code.trim(), newPassword.trim());

      Alert.alert('Éxito', 'Contraseña actualizada. Ya puedes iniciar sesión.');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'No se pudo cambiar la contraseña');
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
          <FormContainer style={{ marginTop: 40 }}>
            <InputLabel>Ingresa el código y tu nueva contraseña</InputLabel>

            <InputLabel>Correo</InputLabel>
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
              />
            </InputContainer>

            <InputLabel>Código (6 dígitos)</InputLabel>
            <InputContainer focused={code.length > 0}>
              <IconContainer>
                <Ionicons name="key-outline" size={18} color="#5dc1b9" />
              </IconContainer>
              <Input
                placeholder="123456"
                placeholderTextColor="rgba(93, 193, 185, 0.6)"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                editable={!loading}
                maxLength={6}
              />
            </InputContainer>

            <InputLabel>Nueva contraseña</InputLabel>
            <InputContainer focused={newPassword.length > 0}>
              <IconContainer>
                <Ionicons name="lock-closed-outline" size={18} color="#5dc1b9" />
              </IconContainer>
              <Input
                placeholder="Nueva contraseña"
                placeholderTextColor="rgba(93, 193, 185, 0.6)"
                secureTextEntry={!showPassword}
                value={newPassword}
                onChangeText={setNewPassword}
                editable={!loading}
                autoCapitalize="none"
              />
              <TouchableWithoutFeedback onPress={() => setShowPassword((p) => !p)}>
                <IconContainer>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#5dc1b9"
                  />
                </IconContainer>
              </TouchableWithoutFeedback>
            </InputContainer>

            <InputLabel>Confirmar contraseña</InputLabel>
            <InputContainer focused={confirm.length > 0}>
              <IconContainer>
                <Ionicons name="lock-closed-outline" size={18} color="#5dc1b9" />
              </IconContainer>
              <Input
                placeholder="Repite la contraseña"
                placeholderTextColor="rgba(93, 193, 185, 0.6)"
                secureTextEntry={!showPassword}
                value={confirm}
                onChangeText={setConfirm}
                editable={!loading}
                autoCapitalize="none"
              />
            </InputContainer>

            <Button onPress={handleReset} disabled={loading} activeOpacity={0.8}>
              <ButtonText>{loading ? 'Guardando...' : 'Cambiar contraseña'}</ButtonText>
              <Ionicons name="checkmark-circle-outline" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
            </Button>

            <LinkText onPress={() => navigation.navigate('Login')}>
              Volver al login
            </LinkText>
          </FormContainer>
        </GradientBackground>
      </Container>
    </TouchableWithoutFeedback>
  );
};

export default ResetPasswordScreen;
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { updateMiPerfilUsuario } from '../../services/userService';

import {
  ScreenContainer,
  FormContainer,
  Input,
  InputContainer,
  StyledButton,
  ButtonText,
  Label,
} from '../../styles/ProfileStyles';

const EXTRA_BOTTOM_SPACE = 24;  // espacio extra arriba del teclado
const TOP_SPACE = 18;           // espacio entre header y formulario

const EditUserProfileScreen = ({ route, navigation }) => {
  const { usuario } = route.params;

  const [formData, setFormData] = useState({
    nombre: usuario.nombre || '',
    apellido: usuario.apellido || '',
    email: usuario.email || '',
    telefono: usuario.telefono || '',
  });

  const [loading, setLoading] = useState(false);

  // ✅ altura real del teclado
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // refs por si luego quieres “auto scroll a input”
  const scrollRef = useRef(null);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const subShow = Keyboard.addListener(showEvent, (e) => {
      const h = e?.endCoordinates?.height || 0;
      setKeyboardHeight(h);
    });

    const subHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  const handleChange = (name, value) => setFormData((prev) => ({ ...prev, [name]: value }));

  const handleSave = async () => {
    if (!formData.email) {
      Alert.alert('Error', 'El correo electrónico es obligatorio.');
      return;
    }

    setLoading(true);
    try {
      const response = await updateMiPerfilUsuario(formData);
      Alert.alert('Éxito', response.message || 'Tu perfil ha sido actualizado.');
      navigation.navigate('Profile', { updatedUser: response.user });
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo actualizar tu perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      // ✅ en iOS padding suele funcionar mejor
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      // ✅ no lo dejes enorme: aquí solo compensa el header del stack
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ flex: 1 }}>
          <ScreenContainer
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            // ✅ iOS: ayuda con safe area / header
            contentInsetAdjustmentBehavior="automatic"
            // ✅ iOS 16+ (si existe) ajusta insets con teclado automáticamente
            automaticallyAdjustKeyboardInsets={true}
            contentContainerStyle={{
              paddingTop: TOP_SPACE, // ✅ espacio bajo el header
              paddingBottom: keyboardHeight + EXTRA_BOTTOM_SPACE, // ✅ evita que teclado tape el botón
            }}
          >
            <FormContainer>
              <Label>Nombre</Label>
              <InputContainer>
                <Ionicons name="person-outline" size={22} color="#718096" />
                <Input
                  value={formData.nombre}
                  onChangeText={(val) => handleChange('nombre', val)}
                  placeholder="Tu nombre"
                  returnKeyType="next"
                />
              </InputContainer>

              <Label>Apellido</Label>
              <InputContainer>
                <Ionicons name="person-outline" size={22} color="#718096" />
                <Input
                  value={formData.apellido}
                  onChangeText={(val) => handleChange('apellido', val)}
                  placeholder="Tu apellido"
                  returnKeyType="next"
                />
              </InputContainer>

              <Label>Email</Label>
              <InputContainer>
                <Ionicons name="mail-outline" size={22} color="#718096" />
                <Input
                  value={formData.email}
                  onChangeText={(val) => handleChange('email', val)}
                  placeholder="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </InputContainer>

              <Label>Teléfono</Label>
              <InputContainer>
                <Ionicons name="call-outline" size={22} color="#718096" />
                <Input
                  value={formData.telefono}
                  onChangeText={(val) => handleChange('telefono', val)}
                  placeholder="Teléfono"
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
              </InputContainer>

              {loading ? (
                <ActivityIndicator size="large" color="#42a8a1" style={{ marginTop: 18 }} />
              ) : (
                <StyledButton onPress={handleSave} activeOpacity={0.9} style={{ marginTop: 18 }}>
                  <Feather name="save" size={20} color="#fff" />
                  <ButtonText>Guardar Cambios</ButtonText>
                </StyledButton>
              )}
            </FormContainer>
          </ScreenContainer>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default EditUserProfileScreen;

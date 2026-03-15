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
import { useTranslation } from 'react-i18next';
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
import { useSettings } from '../../context/SettingsContext';

const EXTRA_BOTTOM_SPACE = 24;
const TOP_SPACE = 18;

const EditUserProfileScreen = ({ route, navigation }) => {
  const { usuario } = route.params;
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings?.theme === 'dark';

  const [formData, setFormData] = useState({
    nombre: usuario.nombre || '',
    apellido: usuario.apellido || '',
    email: usuario.email || '',
    telefono: usuario.telefono || '',
  });

  const [loading, setLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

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
      Alert.alert(t('common.error'), t('editarUsuario.alerts.emailRequired'));
      return;
    }

    setLoading(true);
    try {
      const response = await updateMiPerfilUsuario(formData);
      Alert.alert(
        t('common.success'),
        response.message || t('editarUsuario.alerts.updatedProfile')
      );
      navigation.navigate('Profile', { updatedUser: response.user });
    } catch (error) {
      Alert.alert(t('common.error'), error.message || t('editarUsuario.alerts.updateError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ flex: 1 }}>
          <ScreenContainer
            ref={scrollRef}
            $isDark={isDark}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentInsetAdjustmentBehavior="automatic"
            automaticallyAdjustKeyboardInsets={true}
            contentContainerStyle={{
              paddingTop: TOP_SPACE,
              paddingBottom: keyboardHeight + EXTRA_BOTTOM_SPACE,
            }}
          >
            <FormContainer>
              <Label $isDark={isDark}>{t('editarUsuario.name')}</Label>
              <InputContainer $isDark={isDark}>
                <Ionicons name="person-outline" size={22} color={isDark ? '#94a3b8' : '#718096'} />
                <Input
                  $isDark={isDark}
                  value={formData.nombre}
                  onChangeText={(val) => handleChange('nombre', val)}
                  placeholder={t('editarUsuario.namePlaceholder')}
                  returnKeyType="next"
                />
              </InputContainer>

              <Label $isDark={isDark}>{t('editarUsuario.lastName')}</Label>
              <InputContainer $isDark={isDark}>
                <Ionicons name="person-outline" size={22} color={isDark ? '#94a3b8' : '#718096'} />
                <Input
                  $isDark={isDark}
                  value={formData.apellido}
                  onChangeText={(val) => handleChange('apellido', val)}
                  placeholder={t('editarUsuario.lastNamePlaceholder')}
                  returnKeyType="next"
                />
              </InputContainer>

              <Label $isDark={isDark}>{t('editarUsuario.email')}</Label>
              <InputContainer $isDark={isDark}>
                <Ionicons name="mail-outline" size={22} color={isDark ? '#94a3b8' : '#718096'} />
                <Input
                  $isDark={isDark}
                  value={formData.email}
                  onChangeText={(val) => handleChange('email', val)}
                  placeholder={t('editarUsuario.emailPlaceholder')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </InputContainer>

              <Label $isDark={isDark}>{t('editarUsuario.phone')}</Label>
              <InputContainer $isDark={isDark}>
                <Ionicons name="call-outline" size={22} color={isDark ? '#94a3b8' : '#718096'} />
                <Input
                  $isDark={isDark}
                  value={formData.telefono}
                  onChangeText={(val) => handleChange('telefono', val)}
                  placeholder={t('editarUsuario.phonePlaceholder')}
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
                  <ButtonText>{t('editarUsuario.saveChanges')}</ButtonText>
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
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GiftedChat, Bubble, Send, InputToolbar } from 'react-native-gifted-chat';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendMobileQuery } from '../../services/chatbotService';
import { useHeaderHeight } from '@react-navigation/elements';

const STORAGE_KEY = '@animtech_chatbot_messages_v1';
const HISTORY_TO_SEND = 12;

const COLORS = {
  bg: '#FFFFFF',
  botBubble: '#F1F5F9',   // gris clarito
  userBubble: '#DCFCE7',  // verde suave
  text: '#111827',
  muted: '#6B7280',
  inputBar: '#FFFFFF',
  border: '#E5E7EB',
  accent: '#42a8a1',
  inactive: '#9CA3AF',
  header: '#42a8a1',
};

const ChatbotScreen = ({ navigation }) => {
  const headerHeight = useHeaderHeight();

  const [messages, setMessages] = useState([]);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const USER = useMemo(() => ({ _id: 1, name: 'Tú' }), []);
  const BOT = useMemo(() => ({ _id: 2, name: 'AnimBot' }), []);

  const messagesRef = useRef([]);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const clearChat = useCallback(() => {
    Alert.alert('¿Limpiar chat?', 'Se borrará el historial guardado en este celular.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sí, borrar',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setMessages([
            {
              _id: `initial-${Date.now()}`,
              text: 'Listo 😊 Empecemos de nuevo. ¿Qué le pasa a tu mascota? 🐾',
              createdAt: new Date(),
              user: BOT,
            },
          ]);
        },
      },
    ]);
  }, [BOT]);

  useLayoutEffect(() => {
    navigation?.setOptions?.({
      headerShown: true,
      title: 'AnimBot',
      headerStyle: { backgroundColor: COLORS.header },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: '800' },
      headerRight: () => (
        <TouchableOpacity onPress={clearChat} style={{ paddingHorizontal: 12 }}>
          <Ionicons name="trash-outline" size={22} color="#fff" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, clearChat]);

  // ✅ restaurar historial
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const fixed = parsed.map((m) => ({
              ...m,
              createdAt: m?.createdAt ? new Date(m.createdAt) : new Date(),
            }));
            setMessages(fixed);
          } else {
            setMessages([
              {
                _id: `initial-${Date.now()}`,
                text: '¡Hola! 🐾 Soy AnimBot. Cuéntame qué le pasa a tu perrito o gatito 😺',
                createdAt: new Date(),
                user: BOT,
              },
            ]);
          }
        } else {
          setMessages([
            {
              _id: `initial-${Date.now()}`,
              text: '¡Hola! 🐾 Soy AnimBot. Cuéntame qué le pasa a tu perrito o gatito 😺',
              createdAt: new Date(),
              user: BOT,
            },
          ]);
        }
      } catch {
        setMessages([
          {
            _id: `initial-${Date.now()}`,
            text: '¡Hola! 🐾 Soy AnimBot. Cuéntame qué le pasa a tu mascota 😺',
            createdAt: new Date(),
            user: BOT,
          },
        ]);
      } finally {
        setIsRestoring(false);
      }
    })();
  }, [BOT]);

  // ✅ guardar historial
  useEffect(() => {
    if (isRestoring) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(messages)).catch(() => {});
  }, [messages, isRestoring]);

  const onSend = useCallback(async (newMessages = []) => {
    const userMessage = newMessages[0];
    if (!userMessage?.text?.trim()) return;

    setMessages((prev) => GiftedChat.append(prev, userMessage));
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const snapshot = [userMessage, ...messagesRef.current].slice(0, HISTORY_TO_SEND);
      const history = snapshot.reverse().map((msg) => ({
        role: msg.user?._id === 1 ? 'user' : 'model',
        parts: [{ text: msg.text }],
      }));

      const response = await sendMobileQuery(userMessage.text, history);

      const botMessage = {
        _id: `bot-${Date.now()}`,
        text: response?.reply || 'No recibí respuesta 😿',
        createdAt: new Date(),
        user: BOT,
      };

      setMessages((prev) => GiftedChat.append(prev, botMessage));
    } catch (error) {
      const isNetwork = (error?.message || '').toLowerCase().includes('network');
      setMessages((prev) =>
        GiftedChat.append(prev, {
          _id: `error-${Date.now()}`,
          text: isNetwork
            ? 'No pude conectarme al servidor 😿\n\n✅ Revisa: misma WiFi, IP correcta, backend prendido y firewall.'
            : (error?.response?.data?.error || error?.message || 'Error en la consulta 😿'),
          createdAt: new Date(),
          user: BOT,
        })
      );
    } finally {
      setIsLoading(false);
    }
  }, [BOT]);

  if (isRestoring) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.header} />
        <Text style={{ marginTop: 10, color: COLORS.muted }}>Cargando chat…</Text>
      </SafeAreaView>
    );
  }

  // ✅ FIX: quitar key del spread (para que no vuelva el warning)
  const renderBubbleSafe = (props) => {
    const { key: _k, ...rest } = props || {};
    return (
      <Bubble
        {...rest}
        wrapperStyle={{ left: styles.bubbleLeft, right: styles.bubbleRight }}
        textStyle={{ left: styles.textLeft, right: styles.textRight }}
      />
    );
  };

  const renderInputToolbarSafe = (props) => {
    const { key: _k, ...rest } = props || {};
    return (
      <InputToolbar
        {...rest}
        containerStyle={styles.inputToolbar}
        primaryStyle={styles.inputPrimary}
      />
    );
  };

  const renderSendSafe = (props) => {
    const { key: _k, ...rest } = props || {};
    const canSend = rest.text && rest.text.trim().length > 0;
    return (
      <Send {...rest} disabled={isLoading || !canSend} containerStyle={styles.sendContainer}>
        <View style={[styles.sendBtn, { opacity: canSend ? 1 : 0.55 }]}>
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <FontAwesome name="paper-plane" size={18} color="#fff" />
          )}
        </View>
      </Send>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight + 10 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
          <GiftedChat
            messages={messages}
            onSend={onSend}
            user={USER}
            placeholder="Escribe un mensaje…"
            alwaysShowSend
            isTyping={isLoading}
            keyboardShouldPersistTaps="handled"
            renderBubble={renderBubbleSafe}
            renderInputToolbar={renderInputToolbarSafe}
            renderSend={renderSendSafe}

            // ✅ claves para que no tape el teclado (ANDROID también)
            bottomOffset={Platform.OS === 'ios' ? 18 : 18}

            // ✅ empuja el contenido (últimos mensajes) arriba
            messagesContainerStyle={styles.messagesContainer}

            // ✅ scroll más cómodo
            scrollToBottom
            scrollToBottomOffset={240}
            minInputToolbarHeight={64}

            // ✅ IMPORTANTÍSIMO: paddingBottom extra para que el último mensaje NO quede bajo el input/teclado
            listViewProps={{
              keyboardShouldPersistTaps: 'handled',
              contentContainerStyle: {
                paddingTop: 10,
                paddingBottom: 80, // 👈 esto es lo que más evita que se tape
                backgroundColor: COLORS.bg,
              },
            }}

            textInputProps={{
              placeholderTextColor: COLORS.muted,
            }}

            // ✅ input blanco “normal”
            textInputStyle={styles.textInput}
          />
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  center: { justifyContent: 'center', alignItems: 'center' },

  messagesContainer: {
    backgroundColor: COLORS.bg,
    paddingBottom: 10,
  },

  bubbleLeft: {
    backgroundColor: COLORS.botBubble,
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginLeft: 6,
    marginBottom: 2,
    maxWidth: '86%',
  },
  bubbleRight: {
    backgroundColor: COLORS.userBubble,
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginBottom: 2,
    maxWidth: '86%',
  },

  textLeft: { color: COLORS.text, fontSize: 14.5, lineHeight: 20 },
  textRight: { color: COLORS.text, fontSize: 14.5, lineHeight: 20 },

  inputToolbar: {
    backgroundColor: COLORS.inputBar,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputPrimary: {
    alignItems: 'flex-end',
  },

  textInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingTop: Platform.OS === 'ios' ? 10 : 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 8,
    minHeight: 44,
    fontSize: 14.5,
    color: COLORS.text,
  },

  sendContainer: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 2,
    paddingLeft: 8,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChatbotScreen;

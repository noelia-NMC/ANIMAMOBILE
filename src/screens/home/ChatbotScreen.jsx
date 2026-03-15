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
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';

const STORAGE_KEY = '@animtech_chatbot_messages_v1';
const HISTORY_TO_SEND = 12;

const getColors = (isDark) => ({
  bg: isDark ? '#0f172a' : '#FFFFFF',
  botBubble: isDark ? '#1e293b' : '#F1F5F9',
  userBubble: isDark ? '#1f4d46' : '#DCFCE7',
  text: isDark ? '#f1f5f9' : '#111827',
  muted: isDark ? '#94a3b8' : '#6B7280',
  inputBar: isDark ? '#1e293b' : '#FFFFFF',
  border: isDark ? '#334155' : '#E5E7EB',
  accent: '#42a8a1',
  inactive: isDark ? '#64748b' : '#9CA3AF',
  header: '#42a8a1',
  inputBg: isDark ? '#0f172a' : '#F9FAFB',
});

const ChatbotScreen = ({ navigation }) => {
  const headerHeight = useHeaderHeight();
  const { t } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';
  const COLORS = useMemo(() => getColors(isDark), [isDark]);
  const styles = useMemo(() => createStyles(COLORS), [COLORS]);

  const [messages, setMessages] = useState([]);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const USER = useMemo(() => ({ _id: 1, name: t('chatbot.you') }), [t]);
  const BOT = useMemo(() => ({ _id: 2, name: 'AnimBot' }), []);

  const messagesRef = useRef([]);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const clearChat = useCallback(() => {
    Alert.alert(
      t('chatbot.clearChatTitle'),
      t('chatbot.clearChatMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('chatbot.clearChatConfirm'),
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setMessages([
              {
                _id: `initial-${Date.now()}`,
                text: t('chatbot.restartMessage'),
                createdAt: new Date(),
                user: BOT,
              },
            ]);
          },
        },
      ]
    );
  }, [BOT, t]);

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
  }, [navigation, clearChat, COLORS.header]);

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
                text: t('chatbot.welcomeDogCat'),
                createdAt: new Date(),
                user: BOT,
              },
            ]);
          }
        } else {
          setMessages([
            {
              _id: `initial-${Date.now()}`,
              text: t('chatbot.welcomeDogCat'),
              createdAt: new Date(),
              user: BOT,
            },
          ]);
        }
      } catch {
        setMessages([
          {
            _id: `initial-${Date.now()}`,
            text: t('chatbot.welcomePet'),
            createdAt: new Date(),
            user: BOT,
          },
        ]);
      } finally {
        setIsRestoring(false);
      }
    })();
  }, [BOT, t]);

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
        text: response?.reply || t('chatbot.noResponse'),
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
            ? t('chatbot.networkError')
            : (error?.response?.data?.error || error?.message || t('chatbot.queryError')),
          createdAt: new Date(),
          user: BOT,
        })
      );
    } finally {
      setIsLoading(false);
    }
  }, [BOT, t]);

  if (isRestoring) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.header} />
        <Text style={{ marginTop: 10, color: COLORS.muted }}>
          {t('chatbot.loadingChat')}
        </Text>
      </SafeAreaView>
    );
  }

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
            placeholder={t('chatbot.placeholder')}
            alwaysShowSend
            isTyping={isLoading}
            keyboardShouldPersistTaps="handled"
            renderBubble={renderBubbleSafe}
            renderInputToolbar={renderInputToolbarSafe}
            renderSend={renderSendSafe}
            bottomOffset={Platform.OS === 'ios' ? 18 : 18}
            messagesContainerStyle={styles.messagesContainer}
            scrollToBottom
            scrollToBottomOffset={240}
            minInputToolbarHeight={64}
            listViewProps={{
              keyboardShouldPersistTaps: 'handled',
              contentContainerStyle: {
                paddingTop: 10,
                paddingBottom: 80,
                backgroundColor: COLORS.bg,
              },
            }}
            textInputProps={{
              placeholderTextColor: COLORS.muted,
            }}
            textInputStyle={styles.textInput}
          />
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const createStyles = (COLORS) =>
  StyleSheet.create({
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
      backgroundColor: COLORS.inputBg,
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
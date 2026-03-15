import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../config/i18n';
import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';

const SettingsContext = createContext();

const STORAGE_KEY = 'app_settings';

const DEFAULT_SETTINGS = {
  language: 'es',
  notifications: {
    eventos: true,
    rescates: false,
  },
  theme: 'light',
};

const deepMerge = (target, source) => {
  const output = { ...target };
  if (!source || typeof source !== 'object') return output;

  Object.keys(source).forEach((key) => {
    const srcVal = source[key];
    const tgtVal = output[key];

    if (Array.isArray(srcVal)) {
      output[key] = srcVal;
    } else if (srcVal && typeof srcVal === 'object') {
      output[key] = deepMerge(
        tgtVal && typeof tgtVal === 'object' ? tgtVal : {},
        srcVal
      );
    } else if (srcVal !== undefined) {
      output[key] = srcVal;
    }
  });

  return output;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const saveSettings = useCallback(async (newSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = deepMerge(DEFAULT_SETTINGS, parsed);

        setSettings(merged);
        await i18n.changeLanguage(merged.language || DEFAULT_SETTINGS.language);
      } else {
        setSettings(DEFAULT_SETTINGS);
        await i18n.changeLanguage(DEFAULT_SETTINGS.language);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      setSettings(DEFAULT_SETTINGS);
      await i18n.changeLanguage(DEFAULT_SETTINGS.language);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const ensureEventNotificationsEnabled = async () => {
    try {
      const perm = await Notifications.getPermissionsAsync();
      let finalStatus = perm.status;

      if (finalStatus !== 'granted') {
        const req = await Notifications.requestPermissionsAsync();
        finalStatus = req.status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert(
          i18n.t('common.permission_denied'),
          i18n.t('permissions.events_notifications_required')
        );
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('eventos', {
          name: i18n.t('common.events_channel'),
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          enableVibrate: true,
        });
      }

      return true;
    } catch (e) {
      console.log('Error pidiendo permisos:', e);
      return false;
    }
  };

  const ensureRescatesNearbyEnabled = async () => {
    try {
      const perm = await Notifications.getPermissionsAsync();
      let finalStatus = perm.status;

      if (finalStatus !== 'granted') {
        const req = await Notifications.requestPermissionsAsync();
        finalStatus = req.status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert(
          i18n.t('common.permission_denied'),
          i18n.t('permissions.rescues_notifications_required')
        );
        return false;
      }

      const locPerm = await Location.requestForegroundPermissionsAsync();
      if (locPerm.status !== 'granted') {
        Alert.alert(
          i18n.t('common.location_disabled'),
          i18n.t('permissions.rescues_location_required')
        );
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('rescates', {
          name: i18n.t('common.rescues_channel'),
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          enableVibrate: true,
        });
      }

      return true;
    } catch (e) {
      console.log('Error pidiendo permisos rescates:', e);
      return false;
    }
  };

  const updateLanguage = async (language) => {
    if (language === settings.language) return;

    const newSettings = { ...settings, language };
    await i18n.changeLanguage(language);
    await saveSettings(newSettings);
  };

  const updateNotification = async (type, value) => {
    if (type === 'eventos' && value === true) {
      const ok = await ensureEventNotificationsEnabled();
      if (!ok) {
        const deniedSettings = {
          ...settings,
          notifications: { ...settings.notifications, eventos: false },
        };
        await saveSettings(deniedSettings);
        return;
      }
    }

    if (type === 'rescates' && value === true) {
      const ok = await ensureRescatesNearbyEnabled();
      if (!ok) {
        const deniedSettings = {
          ...settings,
          notifications: { ...settings.notifications, rescates: false },
        };
        await saveSettings(deniedSettings);
        return;
      }
    }

    const newSettings = {
      ...settings,
      notifications: { ...settings.notifications, [type]: value },
    };
    await saveSettings(newSettings);
  };

  const updateTheme = async (theme) => {
    if (theme === settings.theme) return;

    const safeTheme = theme === 'dark' ? 'dark' : 'light';
    const newSettings = { ...settings, theme: safeTheme };
    await saveSettings(newSettings);
  };

  const toggleTheme = async () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    await updateTheme(nextTheme);
  };

  const isDarkMode = settings.theme === 'dark';

  const themeColors = useMemo(() => {
    if (isDarkMode) {
      return {
        background: '#0f172a',
        surface: '#1e293b',
        surfaceSecondary: '#111827',
        text: '#f1f5f9',
        textSecondary: '#94a3b8',
        textMuted: '#64748b',
        border: '#334155',
        primary: '#42a8a1',
        danger: '#ef4444',
        white: '#ffffff',
      };
    }

    return {
      background: '#eef2f5',
      surface: '#ffffff',
      surfaceSecondary: '#f8fafc',
      text: '#1f2937',
      textSecondary: '#4b5563',
      textMuted: '#9ca3af',
      border: '#e5e7eb',
      primary: '#42a8a1',
      danger: '#ef4444',
      white: '#ffffff',
    };
  }, [isDarkMode]);

  const value = useMemo(
    () => ({
      settings,
      loading,
      isDarkMode,
      currentLanguage: settings.language,
      themeColors,
      updateLanguage,
      updateNotification,
      updateTheme,
      toggleTheme,
    }),
    [settings, loading, isDarkMode, themeColors]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
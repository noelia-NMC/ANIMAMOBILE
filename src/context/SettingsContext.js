// src/context/SettingsContext.js

import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../config/i18n';
import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location'; // ✅ NUEVO (solo para rescates)

const SettingsContext = createContext();

const STORAGE_KEY = 'app_settings';

const DEFAULT_SETTINGS = {
  language: 'es',
  notifications: {
    eventos: true,
    rescates: false,
  },
  units: {
    temperature: 'C',
  },
  theme: 'light',
};

// Merge profundo simple para objetos (evita que se pierda notifications/units)
const deepMerge = (target, source) => {
  const output = { ...target };
  if (!source || typeof source !== 'object') return output;

  Object.keys(source).forEach((key) => {
    const srcVal = source[key];
    const tgtVal = output[key];

    if (Array.isArray(srcVal)) {
      output[key] = srcVal;
    } else if (srcVal && typeof srcVal === 'object') {
      output[key] = deepMerge(tgtVal && typeof tgtVal === 'object' ? tgtVal : {}, srcVal);
    } else {
      output[key] = srcVal;
    }
  });

  return output;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = deepMerge(DEFAULT_SETTINGS, parsed);

        setSettings(merged);

        // aplicar idioma guardado
        if (merged.language) {
          await i18n.changeLanguage(merged.language);
        }
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  // ✅ cuando prendas recordatorios de eventos, pedimos permisos aquí (NO TOCAR)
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
          'Permiso denegado',
          'Para recibir recordatorios de eventos, debes permitir notificaciones en tu teléfono.'
        );
        return false;
      }

      // Android: canal (si no lo tienes ya en tu NotificationService)
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('eventos', {
          name: 'Eventos',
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

  // ✅ NUEVO: permisos para rescates cercanos (notifs + ubicación foreground)
  const ensureRescatesNearbyEnabled = async () => {
    try {
      // 1) Notificaciones
      const perm = await Notifications.getPermissionsAsync();
      let finalStatus = perm.status;

      if (finalStatus !== 'granted') {
        const req = await Notifications.requestPermissionsAsync();
        finalStatus = req.status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert(
          'Permiso denegado',
          'Para recibir alertas de rescates cercanos, debes permitir notificaciones en tu teléfono.'
        );
        return false;
      }

      // 2) Ubicación (foreground)
      const locPerm = await Location.requestForegroundPermissionsAsync();
      if (locPerm.status !== 'granted') {
        Alert.alert(
          'Ubicación desactivada',
          'Para detectar rescates cercanos (2–3 km), debes permitir ubicación mientras usas la app.'
        );
        return false;
      }

      // (Opcional) canal Android para "rescates" (no choca con eventos)
      if (Platform.OS === 'android') {
        // No es obligatorio si usas presentNotificationAsync,
        // pero ayuda a tenerlo ordenado.
        await Notifications.setNotificationChannelAsync('rescates', {
          name: 'Rescates',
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
    const newSettings = { ...settings, language };
    await saveSettings(newSettings);
    await i18n.changeLanguage(language);
  };

  const updateNotification = async (type, value) => {
    // ✅ NO TOCAR: eventos
    if (type === 'eventos' && value === true) {
      const ok = await ensureEventNotificationsEnabled();
      if (!ok) {
        // Si no dio permisos, NO guardamos en true
        const newSettingsDenied = {
          ...settings,
          notifications: { ...settings.notifications, eventos: false },
        };
        await saveSettings(newSettingsDenied);
        return;
      }
    }

    // ✅ NUEVO: rescates
    if (type === 'rescates' && value === true) {
      const ok = await ensureRescatesNearbyEnabled();
      if (!ok) {
        const newSettingsDenied = {
          ...settings,
          notifications: { ...settings.notifications, rescates: false },
        };
        await saveSettings(newSettingsDenied);
        return;
      }
    }

    const newSettings = {
      ...settings,
      notifications: { ...settings.notifications, [type]: value },
    };
    await saveSettings(newSettings);
  };

  const updateTemperatureUnit = async (unit) => {
    const newSettings = {
      ...settings,
      units: { ...settings.units, temperature: unit },
    };
    await saveSettings(newSettings);
  };

  // por si luego activas “Apariencia”
  const updateTheme = async (theme) => {
    const newSettings = { ...settings, theme };
    await saveSettings(newSettings);
  };

  const value = useMemo(
    () => ({
      settings,
      loading,
      updateLanguage,
      updateNotification,
      updateTemperatureUnit,
      updateTheme,
    }),
    [settings, loading]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};

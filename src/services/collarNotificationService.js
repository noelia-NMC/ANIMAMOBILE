import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { upsertNotificationToInbox } from './notificationInboxService';
import { addCollarAlertHistory } from './collarAlertService';
import i18n from '../config/i18n';

const STORAGE_KEY = '@anima_collar_notification_state_v1';
const ANDROID_CHANNEL_ID = 'collar-alerts';
const COOLDOWN_MS = 15 * 60 * 1000;

const LIMITS = {
  TEMP_LOW_CRITICAL: 36.0,
  TEMP_HIGH_CRITICAL: 40.5,
  SOUND_HIGH_CRITICAL: 90,
};

const defaultState = {
  temp_low: { active: false, lastSentAt: null },
  temp_high: { active: false, lastSentAt: null },
  sound_high: { active: false, lastSentAt: null },
};

const isEnglish = () => (i18n?.language || 'es').startsWith('en');

const buildTexts = ({ type, temperaturaMascota, nivelSonido }) => {
  const en = isEnglish();

  if (type === 'temp_low') {
    return {
      title: en ? 'Critical collar alert' : 'Alerta crítica del collar',
      body: en
        ? `Body temperature is very low (${Number(temperaturaMascota).toFixed(1)} °C). Check your pet now.`
        : `La temperatura corporal está muy baja (${Number(temperaturaMascota).toFixed(1)} °C). Revisa a tu mascota ahora.`,
      mensaje: en
        ? `Very low body temperature detected: ${Number(temperaturaMascota).toFixed(1)} °C`
        : `Se detectó temperatura corporal muy baja: ${Number(temperaturaMascota).toFixed(1)} °C`,
      severity: 'alta',
    };
  }

  if (type === 'temp_high') {
    return {
      title: en ? 'Critical collar alert' : 'Alerta crítica del collar',
      body: en
        ? `Body temperature is very high (${Number(temperaturaMascota).toFixed(1)} °C). Check your pet now.`
        : `La temperatura corporal está muy alta (${Number(temperaturaMascota).toFixed(1)} °C). Revisa a tu mascota ahora.`,
      mensaje: en
        ? `Very high body temperature detected: ${Number(temperaturaMascota).toFixed(1)} °C`
        : `Se detectó temperatura corporal muy alta: ${Number(temperaturaMascota).toFixed(1)} °C`,
      severity: 'alta',
    };
  }

  if (type === 'sound_high') {
    return {
      title: en ? 'Critical collar alert' : 'Alerta crítica del collar',
      body: en
        ? `Very high activity or distress detected (${Number(nivelSonido)}%). Check your pet now.`
        : `Se detectó actividad o malestar muy alto (${Number(nivelSonido)}%). Revisa a tu mascota ahora.`,
      mensaje: en
        ? `Very high activity or distress detected: ${Number(nivelSonido)}%`
        : `Se detectó actividad o malestar muy alto: ${Number(nivelSonido)}%`,
      severity: 'alta',
    };
  }

  return {
    title: en ? 'Collar alert' : 'Alerta del collar',
    body: en ? 'A critical condition was detected.' : 'Se detectó una condición crítica.',
    mensaje: en ? 'Critical condition detected.' : 'Se detectó una condición crítica.',
    severity: 'alta',
  };
};

const getState = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;

    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...(parsed || {}),
    };
  } catch (error) {
    console.log('Error leyendo estado del collar:', error);
    return defaultState;
  }
};

const saveState = async (state) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.log('Error guardando estado del collar:', error);
  }
};

const ensureNotificationsReady = async () => {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    const perm = await Notifications.getPermissionsAsync();
    let status = perm.status;

    if (status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      status = req.status;
    }

    if (status !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'Alertas del collar',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 300, 200, 300],
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }

    return true;
  } catch (error) {
    console.log('Error preparando notificaciones del collar:', error);
    return false;
  }
};

const sendCollarNotification = async ({
  type,
  temperaturaMascota,
  temperaturaAmbiente,
  nivelSonido,
}) => {
  const texts = buildTexts({
    type,
    temperaturaMascota,
    nivelSonido,
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: texts.title,
      body: texts.body,
      data: {
        screen: 'CollarAlerts',
        type: 'collar',
        alertType: type,
        severity: texts.severity,
        temperaturaMascota,
        temperaturaAmbiente,
        nivelSonido,
        createdAt: new Date().toISOString(),
      },
      sound: 'default',
      ...(Platform.OS === 'android'
        ? {
            android: {
              channelId: ANDROID_CHANNEL_ID,
              priority: 'max',
            },
          }
        : {}),
    },
    trigger: null,
  });

  await upsertNotificationToInbox({
    externalId: `collar:${type}`,
    title: texts.title,
    body: texts.body,
    data: {
      screen: 'CollarAlerts',
      type: 'collar',
      alertType: type,
      severity: texts.severity,
      temperaturaMascota,
      temperaturaAmbiente,
      nivelSonido,
    },
    source: 'collar_monitor',
    triggerDate: new Date().toISOString(),
  });

  await addCollarAlertHistory({
    type,
    severity: texts.severity,
    mensaje: texts.mensaje,
    temperaturaMascota,
    temperaturaAmbiente,
    nivelSonido,
  });
};

export const evaluateCollarAndNotify = async ({
  temperaturaMascota,
  temperaturaAmbiente,
  nivelSonido,
}) => {
  try {
    const tempM = Number(temperaturaMascota);
    const tempA = Number(temperaturaAmbiente);
    const sound = Number(nivelSonido);

    if (!Number.isFinite(tempM) && !Number.isFinite(sound)) return;

    const enabled = await ensureNotificationsReady();
    if (!enabled) return;

    const now = Date.now();
    const state = await getState();

    const risks = [
      {
        key: 'temp_low',
        active: Number.isFinite(tempM) && tempM > 0 && tempM < LIMITS.TEMP_LOW_CRITICAL,
      },
      {
        key: 'temp_high',
        active: Number.isFinite(tempM) && tempM > LIMITS.TEMP_HIGH_CRITICAL,
      },
      {
        key: 'sound_high',
        active: Number.isFinite(sound) && sound > LIMITS.SOUND_HIGH_CRITICAL,
      },
    ];

    for (const risk of risks) {
      const current = state[risk.key] || { active: false, lastSentAt: null };

      if (risk.active) {
        const canSend =
          !current.active ||
          !current.lastSentAt ||
          now - current.lastSentAt >= COOLDOWN_MS;

        if (canSend) {
          await sendCollarNotification({
            type: risk.key,
            temperaturaMascota: Number.isFinite(tempM) ? tempM : null,
            temperaturaAmbiente: Number.isFinite(tempA) ? tempA : null,
            nivelSonido: Number.isFinite(sound) ? sound : null,
          });

          state[risk.key] = {
            active: true,
            lastSentAt: now,
          };
        } else {
          state[risk.key] = {
            ...current,
            active: true,
          };
        }
      } else {
        state[risk.key] = {
          ...current,
          active: false,
        };
      }
    }

    await saveState(state);
  } catch (error) {
    console.log('Error evaluando alertas del collar:', error);
  }
};

export const resetCollarNotificationState = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.log('Error reseteando estado del collar:', error);
  }
};
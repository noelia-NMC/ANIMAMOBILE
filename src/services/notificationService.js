// src/services/notificationService.js
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { upsertNotificationToInbox } from './notificationInboxService';

const STORAGE_KEY_EVENT_NOTIFS = '@anima_event_notifications_v1';
const ANDROID_CHANNEL_ID = 'eventos';

const toLocalYMD = (dateLike) => {
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

class NotificationService {
  static inicializarHandlerGlobal() {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }

  static async configurarNotificaciones() {
    try {
      this.inicializarHandlerGlobal();

      const perm = await Notifications.getPermissionsAsync();
      let status = perm.status;

      if (status !== 'granted') {
        const req = await Notifications.requestPermissionsAsync();
        status = req.status;
      }

      if (status !== 'granted') {
        return { ok: false, reason: 'permission_denied' };
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
          name: 'Eventos',
          importance: Notifications.AndroidImportance.MAX,
          sound: 'default',
          vibrationPattern: [0, 250, 250, 250],
          enableVibrate: true,
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        });
      }

      return { ok: true };
    } catch (error) {
      console.log('❌ Error configurarNotificaciones:', error);
      return { ok: false, reason: 'config_error' };
    }
  }

  static configurarListenersNotificaciones(navigation) {
    const subReceived = Notifications.addNotificationReceivedListener(async (notification) => {
      try {
        const content = notification?.request?.content;
        const title = content?.title || 'Notificación';
        const body = content?.body || '';
        const data = content?.data || {};

        if (data?.type === 'collar') return;

        const eventoId = data?.eventoId ? String(data.eventoId) : null;
        const externalId = eventoId ? `evento:${eventoId}` : null;

        await upsertNotificationToInbox({
          externalId,
          title,
          body,
          data,
          source: 'received',
          triggerDate: data?.fechaEventoTs || data?.fechaEvento || null,
        });
      } catch (e) {
        console.log('Error guardando received en inbox:', e);
      }
    });

    const subResponse = Notifications.addNotificationResponseReceivedListener(async (response) => {
      try {
        const content = response?.notification?.request?.content;
        const title = content?.title || 'Notificación';
        const body = content?.body || '';
        const data = content?.data || {};

        if (data?.type === 'collar') return;

        const eventoId = data?.eventoId ? String(data.eventoId) : null;
        const externalId = eventoId ? `evento:${eventoId}` : null;

        await upsertNotificationToInbox({
          externalId,
          title,
          body,
          data,
          source: 'tapped',
          triggerDate: data?.fechaEventoTs || data?.fechaEvento || null,
        });

        if (data?.screen === 'Eventos') {
          if (navigation?.isReady?.()) {
            navigation.navigate('Eventos');
          }
        }

        if (data?.screen === 'RescatesMain') {
          if (navigation?.isReady?.()) {
            navigation.navigate('RescatesMain', {
              focusRescateId: data?.rescateId || null,
            });
          }
        }
      } catch (e) {
        console.log('Error guardando tapped en inbox:', e);
      }
    });

    return () => {
      subReceived.remove();
      subResponse.remove();
    };
  }

  static async _getMap() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY_EVENT_NOTIFS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  static async _setMap(map) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_EVENT_NOTIFS, JSON.stringify(map));
    } catch (e) {
      console.log('Error guardando map notifs:', e);
    }
  }

  static async _saveNotificationId(eventoId, notificationId) {
    const map = await this._getMap();
    map[String(eventoId)] = notificationId;
    await this._setMap(map);
  }

  static async _getNotificationId(eventoId) {
    const map = await this._getMap();
    return map[String(eventoId)] || null;
  }

  static async _deleteNotificationId(eventoId) {
    const map = await this._getMap();
    delete map[String(eventoId)];
    await this._setMap(map);
  }

  static async programarNotificacionEvento({
    eventoId,
    titulo,
    tipoEvento,
    mascotaNombre,
    fechaEvento,
    minutosAntes,
    fechaRecordatorio,
  }) {
    if (!eventoId) throw new Error('eventoId requerido');
    if (!(fechaRecordatorio instanceof Date) || isNaN(fechaRecordatorio.getTime())) {
      throw new Error('fechaRecordatorio inválida');
    }

    await this.cancelarNotificacion(String(eventoId));

    const config = await this.configurarNotificaciones();
    if (!config.ok) throw new Error('notificaciones_no_permitidas');

    const ahora = new Date();
    if (fechaRecordatorio <= ahora) {
      fechaRecordatorio = new Date(Date.now() + 5000);
      minutosAntes = 0;
    }

    const whenText = minutosAntes === 0 ? 'Ahora' : `En ${minutosAntes} min`;
    const body = `🗓️ ${titulo} (${tipoEvento}) • 🐾 ${mascotaNombre} • ⏰ ${whenText}`;

    const fechaEventoDate =
      fechaEvento instanceof Date ? fechaEvento : fechaEvento ? new Date(fechaEvento) : null;

    const fechaEventoYMD = fechaEventoDate ? toLocalYMD(fechaEventoDate) : null;
    const fechaEventoTs =
      fechaEventoDate && !isNaN(fechaEventoDate.getTime()) ? fechaEventoDate.getTime() : null;

    const content = {
      title: 'Recordatorio de evento',
      body,
      data: {
        eventoId: String(eventoId),
        screen: 'Eventos',
        titulo,
        tipoEvento,
        mascotaNombre,
        fechaEvento: fechaEventoDate?.toISOString?.() || null,
        fechaEventoYMD,
        fechaEventoTs,
      },
      sound: 'default',
      ...(Platform.OS === 'android'
        ? { android: { channelId: ANDROID_CHANNEL_ID, priority: 'max' } }
        : {}),
    };

    const notificationId = await Notifications.scheduleNotificationAsync({
      content,
      trigger: fechaRecordatorio,
    });

    await this._saveNotificationId(eventoId, notificationId);

    await upsertNotificationToInbox({
      externalId: `evento:${String(eventoId)}`,
      title: content.title,
      body: content.body,
      data: { ...content.data, notificationId },
      source: 'scheduled',
      triggerDate: fechaRecordatorio.toISOString(),
    });

    return notificationId;
  }

  static async cancelarNotificacion(eventoId) {
    try {
      const storedId = await this._getNotificationId(eventoId);
      const toCancel = storedId || eventoId;

      if (toCancel) {
        await Notifications.cancelScheduledNotificationAsync(toCancel);
      }

      if (storedId) {
        await this._deleteNotificationId(eventoId);
      }
    } catch (error) {
      console.log('❌ Error cancelarNotificacion:', error);
    }
  }

  static async cancelarTodasLasNotificacionesDeEventos() {
    try {
      const map = await this._getMap();
      const ids = Object.values(map);

      for (const notifId of ids) {
        try {
          await Notifications.cancelScheduledNotificationAsync(notifId);
        } catch {}
      }

      await AsyncStorage.removeItem(STORAGE_KEY_EVENT_NOTIFS);
      return true;
    } catch (e) {
      console.log('❌ Error cancelarTodasLasNotificacionesDeEventos:', e);
      return false;
    }
  }
}

export default NotificationService;
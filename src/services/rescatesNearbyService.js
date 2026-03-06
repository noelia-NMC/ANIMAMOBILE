// src/services/rescatesNearbyService.js

import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ref, onValue } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import { upsertNotificationToInbox } from './notificationInboxService';

const SETTINGS_KEY = 'app_settings';

// canal android (no choca con eventos)
const ANDROID_CHANNEL_ID = 'rescates';

// radio km (puedes cambiar a 2.5)
const DEFAULT_RADIUS_KM = 2.5;

// para no notificar lo mismo 100 veces
const LAST_SEEN_KEY = '@anima_rescates_last_seen_v1';

const safeParse = (raw, fallback) => {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const getSettings = async () => {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  return safeParse(raw, null);
};

const getLastSeenMap = async () => {
  const raw = await AsyncStorage.getItem(LAST_SEEN_KEY);
  return safeParse(raw, {});
};

const setLastSeenMap = async (map) => {
  await AsyncStorage.setItem(LAST_SEEN_KEY, JSON.stringify(map));
};

const ensureAndroidChannel = async () => {
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Rescates',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      enableVibrate: true,
      sound: 'default',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  } catch (e) {
    // no pasa nada si falla
  }
};

class RescatesNearbyService {
  static _unsubscribe = null;
  static _running = false;

  // Inicia el watcher (foreground)
  static async start({ radiusKm = DEFAULT_RADIUS_KM } = {}) {
    if (this._running) return () => this.stop();
    this._running = true;

    // 1) Checar setting
    const settings = await getSettings();
    const enabled = settings?.notifications?.rescates === true;

    if (!enabled) {
      this._running = false;
      return () => {};
    }

    // 2) Permisos de ubicación
    const locPerm = await Location.getForegroundPermissionsAsync();
    if (locPerm.status !== 'granted') {
      this._running = false;
      return () => {};
    }

    // 3) Ubicación actual
    let userCoords = null;
    try {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 15000,
      });
      userCoords = pos.coords;
    } catch (e) {
      this._running = false;
      return () => {};
    }

    // 4) Canal Android
    await ensureAndroidChannel();

    // 5) Estado anti-duplicados (last seen)
    const lastSeen = await getLastSeenMap();

    // 6) Listener Firebase
    const rescatesRef = ref(db, 'rescates');
    this._unsubscribe = onValue(
      rescatesRef,
      async (snapshot) => {
        try {
          const data = snapshot.val();
          if (!data || !userCoords) return;

          // Re-leer setting cada vez (por si apagan el switch sin reiniciar la app)
          const s = await getSettings();
          const isOn = s?.notifications?.rescates === true;
          if (!isOn) return;

          // Recalcular ubicación cada cierto tiempo? (simple: usamos la inicial)
          // Si quieres “live”, luego lo mejoramos con watchPositionAsync.

          const entries = Object.entries(data);

          for (const [id, rescate] of entries) {
            // Solo rescates pendientes/activos
            if (!rescate) continue;
            if (rescate.activo === false) continue;
            if (rescate.estado !== 'pendiente') continue;

            const lat = rescate?.ubicacion?.lat;
            const lng = rescate?.ubicacion?.lng;
            if (typeof lat !== 'number' || typeof lng !== 'number') continue;

            // Anti-duplicado por id
            if (lastSeen[id]) continue;

            const distKm = haversineKm(
              userCoords.latitude,
              userCoords.longitude,
              lat,
              lng
            );

            if (distKm <= radiusKm) {
              const shortDesc =
                (rescate.descripcion || '').trim().slice(0, 80) || 'Un animal necesita ayuda';

              const title = '🆘 Rescate cerca de ti';
              const body = `${shortDesc}${shortDesc.length >= 80 ? '...' : ''} • 📍 ${distKm.toFixed(
                1
              )} km`;

              // Notificación local
              const notifContent = {
                title,
                body,
                data: {
                  tipo: 'rescate',
                  rescateId: String(id),
                  screen: 'RescatesMain',
                  distanciaKm: distKm,
                  ubicacion: { lat, lng },
                },
                sound: 'default',
                android: { channelId: ANDROID_CHANNEL_ID, priority: 'max' },
              };

              await Notifications.presentNotificationAsync(notifContent);

              // Guardar en bandeja
              await upsertNotificationToInbox({
                externalId: `rescate:${String(id)}`,
                title,
                body,
                data: notifContent.data,
                source: 'received',
                triggerDate: new Date().toISOString(),
              });

              // Marcar como visto para no repetir
              lastSeen[id] = new Date().toISOString();
              await setLastSeenMap(lastSeen);
            } else {
              // aunque esté lejos, igual marcamos como visto?
              // NO. Porque si se mueve el usuario, podría acercarse.
              // Entonces solo marcamos cuando notificamos.
            }
          }
        } catch (e) {
          console.log('❌ Error en watcher rescates:', e);
        }
      },
      (error) => {
        console.log('❌ Error escuchando rescates (Firebase):', error);
      }
    );

    return () => this.stop();
  }

  static stop() {
    try {
      if (typeof this._unsubscribe === 'function') this._unsubscribe();
    } catch {}
    this._unsubscribe = null;
    this._running = false;
  }
}

export default RescatesNearbyService;

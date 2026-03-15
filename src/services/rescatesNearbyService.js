import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ref, query, orderByChild, startAt, onChildAdded, off } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import { upsertNotificationToInbox } from './notificationInboxService';
import { getMiPerfilUsuario } from './userService';

const SETTINGS_KEY = 'app_settings';
const LAST_SEEN_KEY = '@anima_rescates_last_seen_v1';
const ANDROID_CHANNEL_ID = 'rescates';
const DEFAULT_RADIUS_KM = 2;

let rescatesQueryRef = null;
let isRunning = false;

const safeParse = (raw, fallback) => {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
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
  } catch {}
};

const getUserCoords = async () => {
  const loc = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
    timeout: 15000,
  });

  return {
    latitude: loc.coords.latitude,
    longitude: loc.coords.longitude,
  };
};

const shouldNotifyRescate = (rescate) => {
  if (!rescate) return false;
  if (rescate.activo === false) return false;
  if (String(rescate.estado || '').toLowerCase() !== 'pendiente') return false;
  if (!rescate.ubicacion) return false;

  const lat = rescate?.ubicacion?.lat;
  const lng = rescate?.ubicacion?.lng;

  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  return true;
};

const RescatesNearbyService = {
  async start({ radiusKm = DEFAULT_RADIUS_KM } = {}) {
    if (isRunning) return () => this.stop();
    isRunning = true;

    try {
      const settings = await getSettings();
      const enabled = settings?.notifications?.rescates === true;

      if (!enabled) {
        isRunning = false;
        return () => {};
      }

      const locPerm = await Location.getForegroundPermissionsAsync();
      if (locPerm.status !== 'granted') {
        isRunning = false;
        return () => {};
      }

      await ensureAndroidChannel();

      const userCoords = await getUserCoords();
      const lastSeen = await getLastSeenMap();

      let myId = null;
      try {
        const perfil = await getMiPerfilUsuario();
        myId = perfil?.id ?? null;
      } catch {}

      const since = Date.now();
      const rescatesRef = ref(db, 'rescates');
      rescatesQueryRef = query(rescatesRef, orderByChild('fecha'), startAt(since));

      onChildAdded(rescatesQueryRef, async (snap) => {
        try {
          if (!isRunning) return;

          const currentSettings = await getSettings();
          const isOn = currentSettings?.notifications?.rescates === true;
          if (!isOn) return;

          const rescateId = snap.key;
          const rescate = snap.val();

          if (!shouldNotifyRescate(rescate)) return;
          if (lastSeen[rescateId]) return;

          if (myId != null && String(rescate?.creadorId) === String(myId)) {
            return;
          }

          const lat = rescate.ubicacion.lat;
          const lng = rescate.ubicacion.lng;

          const distanciaKm = haversineKm(
            userCoords.latitude,
            userCoords.longitude,
            lat,
            lng
          );

          if (distanciaKm > radiusKm) return;

          const rawDesc = (rescate.descripcion || '').trim() || 'Un animal necesita ayuda';
          const shortDesc = rawDesc.slice(0, 80);

          const title = '🆘 Hay un rescate cerca de ti';
          const body = `${shortDesc}${rawDesc.length > 80 ? '...' : ''} • ${distanciaKm.toFixed(1)} km`;

          const content = {
            title,
            body,
            data: {
              screen: 'RescatesMain',
              rescateId: String(rescateId),
              ubicacion: rescate?.ubicacion || null,
              distanciaKm,
              tipo: 'rescate',
            },
            sound: 'default',
            android: { channelId: ANDROID_CHANNEL_ID, priority: 'max' },
          };

          await Notifications.presentNotificationAsync(content);

          await upsertNotificationToInbox({
            externalId: `rescate:${String(rescateId)}`,
            title: content.title,
            body: content.body,
            data: content.data,
            source: 'received',
            triggerDate: new Date().toISOString(),
          });

          lastSeen[rescateId] = new Date().toISOString();
          await setLastSeenMap(lastSeen);
        } catch (e) {
          console.log('❌ Error en watcher rescates:', e);
        }
      });
    } catch (e) {
      console.log('❌ Error iniciando RescatesNearbyService:', e);
      isRunning = false;
    }

    return () => this.stop();
  },

  stop() {
    isRunning = false;
    if (rescatesQueryRef) {
      try {
        off(rescatesQueryRef);
      } catch {}
    }
    rescatesQueryRef = null;
  },
};

export default RescatesNearbyService;
// src/services/rescateAlertsService.js
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { ref, query, orderByChild, startAt, onChildAdded, off } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import { upsertNotificationToInbox } from './notificationInboxService';

let rescatesQueryRef = null;
let isRunning = false;

const DEFAULT_RADIUS_KM = 3;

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

const safeNumber = (v) => {
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return typeof n === 'number' && !isNaN(n) ? n : null;
};

const getUserCoords = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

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
  // Solo rescates activos y pendientes
  if (!rescate) return false;
  if (rescate.activo === false) return false;
  if (rescate.estado && String(rescate.estado).toLowerCase() !== 'pendiente') return false;
  if (!rescate.ubicacion) return false;

  const lat = safeNumber(rescate?.ubicacion?.lat);
  const lng = safeNumber(rescate?.ubicacion?.lng);
  if (lat === null || lng === null) return false;

  return true;
};

const buildNotificationContent = ({ rescateId, rescate, distanciaKm }) => {
  const descripcion = rescate?.descripcion ? String(rescate.descripcion) : 'Nuevo rescate';
  const shortDesc = descripcion.length > 90 ? descripcion.slice(0, 90) + '…' : descripcion;

  return {
    title: '🆘 Rescate cerca de ti',
    body: `${shortDesc}\n📍 A ~${distanciaKm.toFixed(1)} km`,
    data: {
      screen: 'RescatesMain',
      rescateId: String(rescateId),
      ubicacion: rescate?.ubicacion || null,
      distanciaKm: distanciaKm,
      tipo: 'rescate',
    },
    sound: 'default',
  };
};

const RescateAlertsService = {
  async start({ radiusKm = DEFAULT_RADIUS_KM, ignoreCreatorId = null } = {}) {
    if (isRunning) return;
    isRunning = true;

    // Escuchar solo rescates NUEVOS desde “ahora”
    const since = Date.now();

    const rescatesRef = ref(db, 'rescates');
    rescatesQueryRef = query(rescatesRef, orderByChild('fecha'), startAt(since));

    onChildAdded(rescatesQueryRef, async (snap) => {
      try {
        if (!isRunning) return;

        const rescateId = snap.key;
        const rescate = snap.val();

        if (!shouldNotifyRescate(rescate)) return;

        // opcional: no avisar si yo lo creé
        if (ignoreCreatorId != null && String(rescate?.creadorId) === String(ignoreCreatorId)) {
          return;
        }

        const userCoords = await getUserCoords();
        if (!userCoords) return;

        const lat = safeNumber(rescate?.ubicacion?.lat);
        const lng = safeNumber(rescate?.ubicacion?.lng);
        if (lat === null || lng === null) return;

        const distanciaKm = haversineKm(
          userCoords.latitude,
          userCoords.longitude,
          lat,
          lng
        );

        if (distanciaKm > radiusKm) return;

        // ✅ Disparar notificación local
        const content = buildNotificationContent({ rescateId, rescate, distanciaKm });

        // Esto muestra notificación inmediatamente
        await Notifications.presentNotificationAsync(content);

        // ✅ Guardar en bandeja (inbox)
        await upsertNotificationToInbox({
          externalId: `rescate:${String(rescateId)}`,
          title: content.title,
          body: content.body,
          data: content.data,
          source: 'received',
          triggerDate: new Date().toISOString(),
        });
      } catch (e) {
        console.log('❌ Error en watcher de rescates:', e);
      }
    });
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

export default RescateAlertsService;

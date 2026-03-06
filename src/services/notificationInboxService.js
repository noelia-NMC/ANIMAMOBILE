// src/services/notificationInboxService.js
import AsyncStorage from '@react-native-async-storage/async-storage';

// ✅ ANIMA (importante que sea el mismo para guardar y leer)
const STORAGE_KEY = '@anima_notifications_inbox_v1';
const MAX_ITEMS = 200;

const safeParseJSON = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const getInbox = async () => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return safeParseJSON(raw, []);
};

export const saveInbox = async (items) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

// ✅ Inserta o actualiza por externalId estable (ej: "evento:123")
export const upsertNotificationToInbox = async ({
  externalId = null,
  title,
  body,
  data = {},
  source = 'received', // 'scheduled' | 'received' | 'tapped'
  triggerDate = null,
}) => {
  const now = new Date();
  const current = await getInbox();

  if (externalId) {
    const idx = current.findIndex((n) => n.externalId === externalId);
    if (idx !== -1) {
      const updatedItem = {
        ...current[idx],
        title: title ?? current[idx].title,
        body: body ?? current[idx].body,
        data: { ...(current[idx].data || {}), ...(data || {}) },
        source,
        triggerDate: triggerDate ? new Date(triggerDate).toISOString() : current[idx].triggerDate,
        read: false,
        createdAt: now.toISOString(),
      };

      const copy = [...current];
      copy.splice(idx, 1);
      const finalList = [updatedItem, ...copy].slice(0, MAX_ITEMS);
      await saveInbox(finalList);
      return updatedItem.id;
    }
  }

  const id = `${now.getTime()}_${Math.random().toString(16).slice(2)}`;

  const newItem = {
    id,
    externalId: externalId || null,
    title: title || 'Notificación',
    body: body || '',
    data,
    source,
    createdAt: now.toISOString(),
    read: false,
    triggerDate: triggerDate ? new Date(triggerDate).toISOString() : null,
  };

  // anti-duplicado rápido (mismo title+body en 2s)
  const last = current[0];
  if (last) {
    const lastTime = new Date(last.createdAt).getTime();
    const nowTime = now.getTime();
    const sameTitle = (last.title || '') === newItem.title;
    const sameBody = (last.body || '') === newItem.body;

    if (sameTitle && sameBody && (nowTime - lastTime) < 2000) {
      return last.id;
    }
  }

  const updated = [newItem, ...current].slice(0, MAX_ITEMS);
  await saveInbox(updated);
  return id;
};

export const toggleRead = async (id) => {
  const current = await getInbox();
  const updated = current.map((n) => (n.id === id ? { ...n, read: !n.read } : n));
  await saveInbox(updated);
};

export const deleteNotification = async (id) => {
  const current = await getInbox();
  const updated = current.filter((n) => n.id !== id);
  await saveInbox(updated);
};

export const clearInbox = async () => {
  await saveInbox([]);
};

export const getUnreadCount = async () => {
  const current = await getInbox();
  return current.reduce((acc, n) => acc + (n.read ? 0 : 1), 0);
};

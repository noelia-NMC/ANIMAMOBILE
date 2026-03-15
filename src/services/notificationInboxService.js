import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@anima_notifications_inbox_v1';
const MAX_ITEMS = 200;

const safeParseJSON = (value, fallback = []) => {
  try {
    const parsed = value ? JSON.parse(value) : fallback;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.log('Error parseando notificaciones:', error);
    return fallback;
  }
};

const normalizeItem = (item = {}) => ({
  id: item.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`,
  externalId: item.externalId ?? null,
  title: item.title || 'Notificación',
  body: item.body || '',
  data: item.data && typeof item.data === 'object' ? item.data : {},
  source: item.source || 'received',
  createdAt: item.createdAt || new Date().toISOString(),
  read: Boolean(item.read),
  triggerDate: item.triggerDate || null,
});

export const getInbox = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed = safeParseJSON(raw, []);
    return parsed.map(normalizeItem);
  } catch (error) {
    console.log('Error leyendo inbox:', error);
    return [];
  }
};

export const saveInbox = async (items) => {
  try {
    const safeItems = Array.isArray(items)
      ? items.map(normalizeItem).slice(0, MAX_ITEMS)
      : [];

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safeItems));
    return safeItems;
  } catch (error) {
    console.log('Error guardando inbox:', error);
    throw error;
  }
};

export const ensureInboxStorage = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      return [];
    }

    const parsed = safeParseJSON(raw, []);
    const normalized = parsed.map(normalizeItem);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch (error) {
    console.log('Error asegurando inbox storage:', error);
    return [];
  }
};

export const upsertNotificationToInbox = async ({
  externalId = null,
  title,
  body,
  data = {},
  source = 'received',
  triggerDate = null,
}) => {
  try {
    const now = new Date();
    const current = await getInbox();

    if (externalId) {
      const idx = current.findIndex((n) => n.externalId === externalId);

      if (idx !== -1) {
        const updatedItem = normalizeItem({
          ...current[idx],
          title: title ?? current[idx].title,
          body: body ?? current[idx].body,
          data: {
            ...(current[idx].data || {}),
            ...(data || {}),
          },
          source,
          triggerDate: triggerDate
            ? new Date(triggerDate).toISOString()
            : current[idx].triggerDate,
          read: false,
          createdAt: now.toISOString(),
        });

        const copy = [...current];
        copy.splice(idx, 1);

        const finalList = [updatedItem, ...copy].slice(0, MAX_ITEMS);
        await saveInbox(finalList);
        return updatedItem.id;
      }
    }

    const newItem = normalizeItem({
      id: `${now.getTime()}_${Math.random().toString(16).slice(2)}`,
      externalId: externalId || null,
      title: title || 'Notificación',
      body: body || '',
      data,
      source,
      createdAt: now.toISOString(),
      read: false,
      triggerDate: triggerDate ? new Date(triggerDate).toISOString() : null,
    });

    if (externalId) {
      const existingByExternalId = current.find((n) => n.externalId === externalId);
      if (existingByExternalId) {
        return existingByExternalId.id;
      }
    }

    const last = current[0];
    if (last) {
      const lastTime = new Date(last.createdAt).getTime();
      const nowTime = now.getTime();
      const sameTitle = (last.title || '') === newItem.title;
      const sameBody = (last.body || '') === newItem.body;

      if (sameTitle && sameBody && nowTime - lastTime < 2000) {
        return last.id;
      }
    }

    const updated = [newItem, ...current].slice(0, MAX_ITEMS);
    await saveInbox(updated);
    return newItem.id;
  } catch (error) {
    console.log('Error en upsertNotificationToInbox:', error);
    throw error;
  }
};

export const toggleRead = async (id) => {
  try {
    const current = await getInbox();
    const updated = current.map((n) =>
      n.id === id ? { ...n, read: !n.read } : n
    );
    await saveInbox(updated);
    return updated;
  } catch (error) {
    console.log('Error en toggleRead:', error);
    return [];
  }
};

export const markAsRead = async (id) => {
  try {
    const current = await getInbox();
    const updated = current.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    await saveInbox(updated);
    return updated;
  } catch (error) {
    console.log('Error en markAsRead:', error);
    return [];
  }
};

export const deleteNotification = async (id) => {
  try {
    const current = await getInbox();
    const updated = current.filter((n) => n.id !== id);
    await saveInbox(updated);
    return updated;
  } catch (error) {
    console.log('Error en deleteNotification:', error);
    return [];
  }
};

export const clearInbox = async () => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  } catch (error) {
    console.log('Error en clearInbox:', error);
    return [];
  }
};

export const getUnreadCount = async () => {
  try {
    const current = await getInbox();
    return current.reduce((acc, n) => acc + (n.read ? 0 : 1), 0);
  } catch (error) {
    console.log('Error en getUnreadCount:', error);
    return 0;
  }
};
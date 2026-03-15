import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@anima_collar_alerts_history_v1';
const MAX_ITEMS = 100;

const normalizeAlert = (item = {}) => ({
  id: item.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`,
  type: item.type || 'general',
  severity: item.severity || 'media',
  mensaje: item.mensaje || 'Alerta del collar',
  temperaturaMascota:
    typeof item.temperaturaMascota === 'number' ? item.temperaturaMascota : null,
  temperaturaAmbiente:
    typeof item.temperaturaAmbiente === 'number' ? item.temperaturaAmbiente : null,
  nivelSonido:
    typeof item.nivelSonido === 'number' ? item.nivelSonido : null,
  timestamp: item.timestamp || new Date().toISOString(),
});

const safeParse = (value, fallback = []) => {
  try {
    const parsed = value ? JSON.parse(value) : fallback;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.log('Error parseando historial del collar:', error);
    return fallback;
  }
};

export const getCollarAlertsHistory = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed = safeParse(raw, []);
    return parsed.map(normalizeAlert);
  } catch (error) {
    console.log('Error leyendo historial del collar:', error);
    return [];
  }
};

export const saveCollarAlertsHistory = async (items) => {
  try {
    const safeItems = Array.isArray(items)
      ? items.map(normalizeAlert).slice(0, MAX_ITEMS)
      : [];

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safeItems));
    return safeItems;
  } catch (error) {
    console.log('Error guardando historial del collar:', error);
    return [];
  }
};

export const addCollarAlertHistory = async ({
  type,
  severity = 'alta',
  mensaje,
  temperaturaMascota = null,
  temperaturaAmbiente = null,
  nivelSonido = null,
}) => {
  try {
    const current = await getCollarAlertsHistory();
    const now = new Date();

    const newItem = normalizeAlert({
      id: `${now.getTime()}_${Math.random().toString(16).slice(2)}`,
      type,
      severity,
      mensaje,
      temperaturaMascota,
      temperaturaAmbiente,
      nivelSonido,
      timestamp: now.toISOString(),
    });

    const last = current[0];
    if (last) {
      const sameType = last.type === newItem.type;
      const sameMessage = last.mensaje === newItem.mensaje;
      const diff = now.getTime() - new Date(last.timestamp).getTime();

      if (sameType && sameMessage && diff < 5000) {
        return last.id;
      }
    }

    const updated = [newItem, ...current].slice(0, MAX_ITEMS);
    await saveCollarAlertsHistory(updated);
    return newItem.id;
  } catch (error) {
    console.log('Error agregando historial del collar:', error);
    return null;
  }
};

export const clearCollarAlertsHistory = async () => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  } catch (error) {
    console.log('Error limpiando historial del collar:', error);
    return [];
  }
};
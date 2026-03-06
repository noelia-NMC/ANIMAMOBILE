import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Limpia el almacenamiento local (token, datos temporales, etc.)
 * cuando se detecta una instalación nueva de la app.
 */
export const clearCacheOnFirstInstall = async () => {
  try {
    const firstRun = await AsyncStorage.getItem('@first_run_done');
    if (!firstRun) {
      console.log('🧹 Primera instalación detectada. Limpiando cache...');
      await AsyncStorage.clear();
      await AsyncStorage.setItem('@first_run_done', 'true');
    }
  } catch (error) {
    console.error('Error al limpiar cache en primera instalación:', error);
  }
};

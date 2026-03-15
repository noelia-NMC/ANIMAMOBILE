import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { SettingsProvider, useSettings } from './src/context/SettingsContext';
import { AuthProvider } from './src/context/AuthContext';
import './src/config/i18n';
import { clearCacheOnFirstInstall } from './src/utils/clearCacheOnFirstInstall';
import { BackHandler } from 'react-native';

if (BackHandler && typeof BackHandler.removeEventListener !== 'function') {
  BackHandler.removeEventListener = () => {};
}

const ThemedStatusBar = () => {
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
};

const App = () => {
  useEffect(() => {
    clearCacheOnFirstInstall();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SettingsProvider>
          <ThemedStatusBar />
          <AppNavigator />
        </SettingsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;
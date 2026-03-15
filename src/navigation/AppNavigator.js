import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { navigationRef } from '../services/navigationService';
import { createStackNavigator } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../context/SettingsContext';

import NotificationsBootstrap from '../components/NotificationsBootstrap';
import RescatesAlertsBootstrap from '../components/RescatesAlertsBootstrap';

import AuthLoadingScreen from '../screens/auth/AuthLoadingScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';

import RegistroMascotaScreen from '../screens/medical/RegistroMascotaScreen';
import EventosScreen from '../screens/medical/EventosScreen';

import ProfileScreen from '../screens/profile/ProfileScreen';
import EditUserProfileScreen from '../screens/profile/EditUserProfileScreen';
import EditPetProfileScreen from '../screens/profile/EditPetProfileScreen';
import AgregarMascotaScreen from '../screens/profile/AgregarMascotaScreen';

import ReportesScreen from '../screens/rescue/ReportesScreen';
import RescatesMainScreen from '../screens/rescue/RescatesMainScreen';

import TeleconsultaScreen from '../screens/community/TeleconsultaScreen';
import ComunidadScreen from '../screens/community/ComunidadScreen';
import CommentsScreen from '../screens/community/CommentsScreen';

import ClinicasMapScreen from '../screens/maps/ClinicasMapScreen';

import AjustesScreen from '../screens/settings/AjustesScreen';

import AdiestramientoScreen from '../screens/data/AdiestramientoScreen';

import CollarScreen from '../screens/collar/CollarScreen';
import CollarGraphsScreen from '../screens/collar/CollarGraphsScreen';
import CollarLocationScreen from '../screens/collar/CollarLocationScreen';
import CollarAlertsScreen from '../screens/collar/CollarAlertsScreen';
import CollarHistorialScreen from '../screens/collar/CollarHistorialScreen';

import MainDrawer from './MainDrawer';
import TestDataScreen from '../screens/TestDataScreen';
import ChatbotScreen from '../screens/home/ChatbotScreen';
import NotificacionesScreen from '../screens/home/NotificacionesScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { t } = useTranslation();
  const { settings, themeColors } = useSettings();
  const isDark = settings.theme === 'dark';

  const standardHeaderOptions = {
    headerShown: true,
    headerStyle: {
      backgroundColor: isDark ? themeColors.surfaceSecondary : themeColors.primary,
      elevation: 4,
      shadowOpacity: 0.3,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
    },
    headerTintColor: '#ffffff',
    headerTitleStyle: {
      fontWeight: 'bold',
      fontSize: 18,
    },
    headerTitleAlign: 'center',
    cardStyle: {
      backgroundColor: isDark ? themeColors.background : themeColors.surface,
    },
  };

  return (
    <NavigationContainer ref={navigationRef}>
      <NotificationsBootstrap />
      <RescatesAlertsBootstrap />

      <Stack.Navigator
        initialRouteName="AuthLoading"
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          cardStyle: {
            backgroundColor: isDark ? themeColors.background : themeColors.surface,
          },
          cardStyleInterpolator: ({ current, layouts }) => ({
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.width, 0],
                  }),
                },
              ],
            },
          }),
        }}
      >
        <Stack.Screen name="AuthLoading" component={AuthLoadingScreen} options={{ animationEnabled: false }} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ gestureEnabled: false }} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />

        <Stack.Screen name="MainDrawer" component={MainDrawer} options={{ gestureEnabled: false }} />

        <Stack.Screen
          name="RegistroMascota"
          component={RegistroMascotaScreen}
          options={{
            ...standardHeaderOptions,
            title: t('navigation.first_pet'),
            headerLeft: null,
            gestureEnabled: false,
          }}
        />

        <Stack.Screen
          name="Eventos"
          component={EventosScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.events') }}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.profile') }}
        />
        <Stack.Screen
          name="EditUserProfile"
          component={EditUserProfileScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.edit_profile') }}
        />
        <Stack.Screen
          name="EditPetProfile"
          component={EditPetProfileScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.edit_pet') }}
        />
        <Stack.Screen
          name="AgregarMascota"
          component={AgregarMascotaScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.add_pet') }}
        />

        <Stack.Screen
          name="Collar"
          component={CollarScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.collar') }}
        />
        <Stack.Screen
          name="CollarGraphs"
          component={CollarGraphsScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.collar_graphs') }}
        />
        <Stack.Screen
          name="CollarLocation"
          component={CollarLocationScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.collar_location') }}
        />
        <Stack.Screen
          name="CollarAlerts"
          component={CollarAlertsScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.collar_alerts') }}
        />
        <Stack.Screen
          name="CollarHistorial"
          component={CollarHistorialScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.collar_history') }}
        />

        <Stack.Screen
          name="Reportes"
          component={ReportesScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.reports') }}
        />
        <Stack.Screen name="RescatesMain" component={RescatesMainScreen} />

        <Stack.Screen
          name="Teleconsulta"
          component={TeleconsultaScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.teleconsult') }}
        />
        <Stack.Screen name="Comunidad" component={ComunidadScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="Comments"
          component={CommentsScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.comments') }}
        />

        <Stack.Screen
          name="ClinicasMap"
          component={ClinicasMapScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.clinics_map') }}
        />

        <Stack.Screen
          name="Ajustes"
          component={AjustesScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.settings') }}
        />

        <Stack.Screen
          name="Adiestramiento"
          component={AdiestramientoScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.training') }}
        />

        <Stack.Screen name="TestData" component={TestDataScreen} />
        <Stack.Screen
          name="Chatbot"
          component={ChatbotScreen}
          options={{ ...standardHeaderOptions, title: t('navigation.chatbot') }}
        />
        <Stack.Screen name="Notificaciones" component={NotificacionesScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
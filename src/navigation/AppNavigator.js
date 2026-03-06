import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { navigationRef } from '../services/navigationService';
import { createStackNavigator } from '@react-navigation/stack';

// ✅ Bootstraps
import NotificationsBootstrap from '../components/NotificationsBootstrap';
import RescatesAlertsBootstrap from '../components/RescatesAlertsBootstrap';

// ===== PANTALLAS DE AUTENTICACIÓN =====
import AuthLoadingScreen from '../screens/auth/AuthLoadingScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';

// ===== PANTALLAS MÉDICAS =====
import RegistroMascotaScreen from '../screens/medical/RegistroMascotaScreen';
import EventosScreen from '../screens/medical/EventosScreen';

// ===== PANTALLAS DE PERFIL =====
import ProfileScreen from '../screens/profile/ProfileScreen';
import EditUserProfileScreen from '../screens/profile/EditUserProfileScreen';
import EditPetProfileScreen from '../screens/profile/EditPetProfileScreen';
import AgregarMascotaScreen from '../screens/profile/AgregarMascotaScreen';

// ===== PANTALLAS DE RESCATE =====
import ReportesScreen from '../screens/rescue/ReportesScreen';
import RescatesMainScreen from '../screens/rescue/RescatesMainScreen';

// ===== PANTALLAS DE COMUNIDAD =====
import TeleconsultaScreen from '../screens/community/TeleconsultaScreen';
import ComunidadScreen from '../screens/community/ComunidadScreen';
import CommentsScreen from '../screens/community/CommentsScreen';

// ===== PANTALLAS DE MAPAS =====
import ClinicasMapScreen from '../screens/maps/ClinicasMapScreen';

// ===== PANTALLAS DE CONFIGURACIÓN =====
import AjustesScreen from '../screens/settings/AjustesScreen';

// ===== PANTALLAS DE DATOS/ADIESTRAMIENTO =====
import AdiestramientoScreen from '../screens/data/AdiestramientoScreen';

// ===== PANTALLAS DE COLLAR =====
import CollarScreen from '../screens/collar/CollarScreen';
import CollarGraphsScreen from '../screens/collar/CollarGraphsScreen';
import CollarLocationScreen from '../screens/collar/CollarLocationScreen';
import CollarAlertsScreen from '../screens/collar/CollarAlertsScreen';
import CollarHistorialScreen from '../screens/collar/CollarHistorialScreen';

// ===== NAVEGACIÓN PRINCIPAL =====
import MainDrawer from './MainDrawer';
import TestDataScreen from '../screens/TestDataScreen';
import ChatbotScreen from '../screens/home/ChatbotScreen';
import NotificacionesScreen from '../screens/home/NotificacionesScreen';

const Stack = createStackNavigator();

const standardHeaderOptions = {
  headerShown: true,
  headerStyle: {
    backgroundColor: '#42a8a1',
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
};

const AppNavigator = () => {
  return (
    <NavigationContainer ref={navigationRef}>
      <NotificationsBootstrap />
      <RescatesAlertsBootstrap />

      <Stack.Navigator
        initialRouteName="AuthLoading"
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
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
        <Stack.Screen
          name="AuthLoading"
          component={AuthLoadingScreen}
          options={{ animationEnabled: false }}
        />

        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{ gestureEnabled: false }}
        />

        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />

        <Stack.Screen
          name="MainDrawer"
          component={MainDrawer}
          options={{ gestureEnabled: false }}
        />

        <Stack.Screen
          name="RegistroMascota"
          component={RegistroMascotaScreen}
          options={{
            ...standardHeaderOptions,
            title: 'Registra tu primera mascota',
            headerLeft: null,
            gestureEnabled: false,
          }}
        />

        <Stack.Screen
          name="Eventos"
          component={EventosScreen}
          options={{ ...standardHeaderOptions, title: 'Calendario de eventos' }}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ ...standardHeaderOptions, title: 'Mi perfil' }}
        />
        <Stack.Screen
          name="EditUserProfile"
          component={EditUserProfileScreen}
          options={{ ...standardHeaderOptions, title: 'Editar mi perfil' }}
        />
        <Stack.Screen
          name="EditPetProfile"
          component={EditPetProfileScreen}
          options={{ ...standardHeaderOptions, title: 'Editar perfil de mascota' }}
        />
        <Stack.Screen
          name="AgregarMascota"
          component={AgregarMascotaScreen}
          options={{ ...standardHeaderOptions, title: 'Añadir nueva mascota' }}
        />

        <Stack.Screen
          name="Collar"
          component={CollarScreen}
          options={{ ...standardHeaderOptions, title: 'Collar inteligente' }}
        />
        <Stack.Screen
          name="CollarGraphs"
          component={CollarGraphsScreen}
          options={{ ...standardHeaderOptions, title: 'Gráficos del collar' }}
        />
        <Stack.Screen
          name="CollarLocation"
          component={CollarLocationScreen}
          options={{ ...standardHeaderOptions, title: 'Ubicación GPS' }}
        />
        <Stack.Screen
          name="CollarAlerts"
          component={CollarAlertsScreen}
          options={{ ...standardHeaderOptions, title: 'Alertas del collar' }}
        />
        <Stack.Screen
          name="CollarHistorial"
          component={CollarHistorialScreen}
          options={{ ...standardHeaderOptions, title: 'Historial y reportes' }}
        />

        <Stack.Screen
          name="Reportes"
          component={ReportesScreen}
          options={{ ...standardHeaderOptions, title: 'Mis reportes' }}
        />
        <Stack.Screen
          name="RescatesMain"
          component={RescatesMainScreen}
          options={{ ...standardHeaderOptions, title: 'Centro de rescates' }}
        />

        <Stack.Screen
          name="Teleconsulta"
          component={TeleconsultaScreen}
          options={{ ...standardHeaderOptions, title: 'Teleconsulta veterinaria' }}
        />
        <Stack.Screen
          name="Comunidad"
          component={ComunidadScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Comments"
          component={CommentsScreen}
          options={{ ...standardHeaderOptions, title: 'Comentarios' }}
        />

        <Stack.Screen
          name="ClinicasMap"
          component={ClinicasMapScreen}
          options={{ ...standardHeaderOptions, title: 'Clínicas veterinarias' }}
        />

        <Stack.Screen
          name="Ajustes"
          component={AjustesScreen}
          options={{ ...standardHeaderOptions, title: 'Configuración' }}
        />

        <Stack.Screen
          name="Adiestramiento"
          component={AdiestramientoScreen}
          options={{ ...standardHeaderOptions, title: 'Guía de adiestramiento' }}
        />

        <Stack.Screen name="TestData" component={TestDataScreen} />

        <Stack.Screen
          name="Chatbot"
          component={ChatbotScreen}
          options={{ headerShown: true }}
        />

        <Stack.Screen
          name="Notificaciones"
          component={NotificacionesScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
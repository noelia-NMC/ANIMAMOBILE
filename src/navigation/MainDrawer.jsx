import React, { useState, useCallback } from 'react';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMiPerfilUsuario } from '../services/userService';
import { getMisPerfiles } from '../services/perfilMascotaService';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../context/SettingsContext';

import HomeScreen from '../screens/home/HomeScreen';
import YoRescatoScreen from '../screens/rescue/YoRescatoScreen';
import RescatesActivosScreen from '../screens/rescue/RescatesMainScreen';
import ComunidadScreen from '../screens/community/ComunidadScreen';
import TeleconsultaScreen from '../screens/community/TeleconsultaScreen';
import ClinicasMapScreen from '../screens/maps/ClinicasMapScreen';

const Drawer = createDrawerNavigator();

const getColors = (isDark) => ({
  primary: '#42a8a1',
  primaryDark: '#239089',
  background: isDark ? '#0f172a' : '#1c4a45',
  white: '#ffffff',
  text: '#ffffff',
  inactive: isDark ? '#cbd5e1' : 'rgba(255, 255, 255, 0.72)',
  active: '#ffffff',
  activeBackground: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.1)',
  separator: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(255, 255, 255, 0.15)',
  orb1: '#8ae0db',
  orb2: '#5dc1b9',
});

const DrawerProfileHeader = ({ colors }) => {
  const { user, isGuest, authMode } = useAuth();
  const { t } = useTranslation();

  const [usuario, setUsuario] = useState(null);
  const [mascota, setMascota] = useState(null);
  const [loading, setLoading] = useState(!isGuest);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const fetchData = async () => {
        try {
          if (isGuest) {
            if (!isMounted) return;
            setUsuario({ nombre: user?.nombre || t('drawer.guest') });
            setMascota(null);
            setLoading(false);
            return;
          }

          const storedToken = await AsyncStorage.getItem('userToken');
          const storedAuthMode = await AsyncStorage.getItem('authMode');

          if (!storedToken || storedAuthMode !== 'auth' || authMode !== 'auth') {
            if (!isMounted) return;
            setUsuario(null);
            setMascota(null);
            setLoading(false);
            return;
          }

          if (isMounted) setLoading(true);

          const [userData, petData] = await Promise.all([
            getMiPerfilUsuario(),
            getMisPerfiles(),
          ]);

          if (!isMounted) return;

          setUsuario(userData);
          setMascota(petData?.[0] || null);
        } catch (error) {
          if (!isMounted) return;
          console.error('Error cargando datos para el Drawer Header:', error);
          setUsuario(null);
          setMascota(null);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      fetchData();

      return () => {
        isMounted = false;
      };
    }, [isGuest, user?.nombre, authMode, t])
  );

  const styles = createStyles(colors);

  return (
    <View style={styles.headerContainer}>
      <View style={styles.headerContent}>
        <View style={styles.avatarContainer}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Image
              source={{
                uri: isGuest
                  ? 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
                  : mascota?.foto_url ||
                    'https://cdn-icons-png.flaticon.com/512/616/616554.png',
              }}
              style={styles.headerAvatar}
            />
          )}
        </View>

        <View style={styles.headerTextContainer}>
          <Text numberOfLines={1} style={styles.headerPetName}>
            {loading
              ? t('drawer.loading')
              : isGuest
              ? t('drawer.rescue_mode')
              : mascota?.nombre || t('drawer.my_pet')}
          </Text>

          <Text numberOfLines={1} style={styles.headerUserName}>
            {loading
              ? ' '
              : isGuest
              ? `${user?.nombre || t('drawer.guest')}`
              : `${t('drawer.owner_prefix')} ${usuario?.nombre || t('drawer.you')}`}
          </Text>
        </View>
      </View>
      <View style={styles.headerSeparator} />
    </View>
  );
};

const CustomDrawerContent = (props) => {
  const { logout, isGuest } = useAuth();
  const { t } = useTranslation();
  const { settings } = useSettings();
  const colors = getColors(settings.theme === 'dark');
  const styles = createStyles(colors);

  const handleLogout = async () => {
    try {
      await logout();

      props.navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      isGuest ? t('drawer.logout_guest_title') : t('drawer.logout_title'),
      isGuest ? t('drawer.logout_guest_message') : t('drawer.logout_message'),
      [
        { text: t('drawer.cancel'), style: 'cancel' },
        { text: t('drawer.yes_exit'), onPress: handleLogout, style: 'destructive' },
      ]
    );
  };

  return (
    <View style={styles.drawerContainer}>
      <View style={[styles.lightOrb, styles.orb1]} />
      <View style={[styles.lightOrb, styles.orb2]} />

      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <DrawerProfileHeader colors={colors} />
        <View style={styles.drawerItemsContainer}>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Ionicons name="log-out-outline" color={colors.inactive} size={22} />
          <Text style={styles.logoutLabel}>
            {isGuest ? t('drawer.logout_guest') : t('drawer.logout')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const screenIcons = {
  Inicio: 'home',
  'Yo Rescato': 'megaphone',
  'Ver Rescates': 'search',
  Comunidad: 'people',
  Teleconsulta: 'medkit',
  'Clínicas Maps': 'map',
};

const MainDrawer = () => {
  const { isGuest } = useAuth();
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';
  const colors = getColors(isDark);
  const styles = createStyles(colors);

  return (
    <Drawer.Navigator
      initialRouteName="Inicio"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        drawerStyle: styles.drawer,
        drawerActiveTintColor: colors.active,
        drawerInactiveTintColor: colors.inactive,
        drawerActiveBackgroundColor: 'transparent',
        drawerItemStyle: styles.drawerItem,
        drawerLabelStyle: styles.drawerLabel,
        drawerIcon: ({ focused, color, size }) => {
          const iconName = screenIcons[route.name] || 'alert-circle';
          return (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons
                name={focused ? iconName : `${iconName}-outline`}
                size={focused ? size - 2 : size}
                color={focused ? colors.primaryDark : color}
              />
            </View>
          );
        },
      })}
    >
      <Drawer.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ drawerLabel: t('drawer.home') }}
      />
      <Drawer.Screen
        name="Yo Rescato"
        component={YoRescatoScreen}
        options={{ drawerLabel: t('drawer.rescue') }}
      />
      <Drawer.Screen
        name="Ver Rescates"
        component={RescatesActivosScreen}
        options={{ drawerLabel: t('drawer.rescues') }}
      />
      {!isGuest && (
        <Drawer.Screen
          name="Teleconsulta"
          component={TeleconsultaScreen}
          options={{ drawerLabel: t('drawer.teleconsult') }}
        />
      )}
      {!isGuest && (
        <Drawer.Screen
          name="Clínicas Maps"
          component={ClinicasMapScreen}
          options={{ drawerLabel: t('drawer.clinics') }}
        />
      )}
    </Drawer.Navigator>
  );
};

const createStyles = (colors) =>
  StyleSheet.create({
    drawerContainer: { flex: 1, backgroundColor: colors.background, overflow: 'hidden' },
    lightOrb: { position: 'absolute', width: 400, height: 400, borderRadius: 200 },
    orb1: { top: -150, left: -200, backgroundColor: colors.orb1, opacity: 0.12 },
    orb2: { bottom: -100, right: -250, backgroundColor: colors.orb2, opacity: 0.14 },
    drawer: { backgroundColor: 'transparent', width: 285, borderRightWidth: 0 },

    headerContainer: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20 },
    headerContent: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    avatarContainer: {
      width: 68,
      height: 68,
      borderRadius: 34,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.activeBackground,
      padding: 3,
    },
    headerAvatar: { width: '100%', height: '100%', borderRadius: 31 },
    headerTextContainer: { flex: 1 },
    headerPetName: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
    headerUserName: { fontSize: 14, color: colors.inactive },
    headerSeparator: { height: 1, backgroundColor: colors.separator, marginTop: 25 },

    drawerItemsContainer: { paddingTop: 10 },
    drawerItem: { marginVertical: 6, marginHorizontal: 12, borderRadius: 16, paddingHorizontal: 4 },
    iconContainer: {
      width: 38,
      height: 38,
      borderRadius: 19,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 5,
      marginRight: 10,
    },
    iconContainerActive: { backgroundColor: colors.white },
    drawerLabel: { fontSize: 16, fontWeight: '500' },

    footer: {
      paddingHorizontal: 20,
      paddingVertical: 15,
      paddingBottom: 40,
      borderTopWidth: 1,
      borderTopColor: colors.separator,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.separator,
      backgroundColor: colors.activeBackground,
    },
    logoutLabel: { color: colors.inactive, fontWeight: '600', fontSize: 15 },
  });

export default MainDrawer;
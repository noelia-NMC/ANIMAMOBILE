import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import {
  getInbox,
  deleteNotification,
  clearInbox,
  toggleRead,
  markAsRead,
  ensureInboxStorage,
} from '../../services/notificationInboxService';
import { useSettings } from '../../context/SettingsContext';

const NotificacionesScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();

  const isDark = settings?.theme === 'dark';
  const styles = getStyles(isDark);

  const cargar = async () => {
    try {
      await ensureInboxStorage();
      const data = await getInbox();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log('Error cargando inbox:', e);
      setItems([]);
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await cargar();
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [])
  );

  const onDelete = async (id) => {
    await deleteNotification(id);
    await cargar();
  };

  const onToggleRead = async (id) => {
    await toggleRead(id);
    await cargar();
  };

  const onClearAll = () => {
    Alert.alert(
      t('notificaciones.alerts.clearTitle'),
      t('notificaciones.alerts.clearMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('notificaciones.actions.clear'),
          style: 'destructive',
          onPress: async () => {
            await clearInbox();
            await cargar();
          },
        },
      ]
    );
  };

  const goTo = async (item) => {
    try {
      if (!item.read) {
        await markAsRead(item.id);
        await cargar();
      }

      const screen = item?.data?.screen;

      if (screen === 'Eventos') {
        navigation.navigate('Eventos');
        return;
      }

      if (screen === 'RescatesMain') {
        navigation.navigate('RescatesMain', {
          focusRescateId: item?.data?.rescateId || null,
        });
        return;
      }

      if (screen === 'CollarAlerts') {
        navigation.navigate('CollarAlerts');
        return;
      }

      if (screen === 'Collar') {
        navigation.navigate('Collar');
        return;
      }

      Alert.alert(
        t('notificaciones.alerts.notificationTitle'),
        t('notificaciones.alerts.noScreenAssociated')
      );
    } catch (e) {
      console.log('Error al navegar desde notificación:', e);
    }
  };

  const renderItem = ({ item }) => {
    const fecha = item?.createdAt ? new Date(item.createdAt) : new Date();
    const fechaTexto = Number.isNaN(fecha.getTime())
      ? ''
      : fecha.toLocaleString(i18n.language === 'en' ? 'en-US' : 'es-ES');

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => goTo(item)}
        style={[styles.card, !item.read && styles.cardUnread]}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.title}</Text>
          {!!item.body && <Text style={styles.body}>{item.body}</Text>}
          {!!fechaTexto && <Text style={styles.meta}>{fechaTexto}</Text>}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onToggleRead(item.id)} style={styles.iconBtn}>
            <Ionicons
              name={item.read ? 'mail-open-outline' : 'mail-unread-outline'}
              size={22}
              color="#42a8a1"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={22} color="#e53e3e" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={isDark ? '#f1f5f9' : '#111'} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t('notificaciones.title')}</Text>

        <TouchableOpacity onPress={onClearAll} style={styles.clearBtn}>
          <Ionicons name="trash-bin-outline" size={20} color={isDark ? '#f1f5f9' : '#111'} />
          <Text style={styles.clearText}>{t('notificaciones.actions.clear')}</Text>
        </TouchableOpacity>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons
            name="notifications-off-outline"
            size={48}
            color={isDark ? '#64748b' : '#999'}
          />
          <Text style={styles.emptyText}>{t('notificaciones.empty')}</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 14 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#42a8a1"
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const getStyles = (isDark) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: isDark ? '#0f172a' : '#f4f7f9',
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: isDark ? '#1e293b' : '#fff',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#334155' : '#eee',
    },

    backBtn: {
      padding: 6,
      marginRight: 6,
    },

    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: isDark ? '#f1f5f9' : '#111',
    },

    clearBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      padding: 6,
    },

    clearText: {
      fontSize: 14,
      fontWeight: '600',
      color: isDark ? '#f1f5f9' : '#111',
    },

    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },

    emptyText: {
      marginTop: 10,
      color: isDark ? '#94a3b8' : '#777',
    },

    card: {
      flexDirection: 'row',
      gap: 12,
      backgroundColor: isDark ? '#1e293b' : '#fff',
      padding: 12,
      borderRadius: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#eee',
    },

    cardUnread: {
      borderColor: '#42a8a1',
    },

    title: {
      fontSize: 15,
      fontWeight: '700',
      color: isDark ? '#f1f5f9' : '#111',
    },

    body: {
      marginTop: 4,
      color: isDark ? '#cbd5e1' : '#333',
    },

    meta: {
      marginTop: 6,
      color: isDark ? '#94a3b8' : '#888',
      fontSize: 12,
    },

    actions: {
      justifyContent: 'center',
      gap: 10,
    },

    iconBtn: {
      padding: 6,
    },
  });

export default NotificacionesScreen;
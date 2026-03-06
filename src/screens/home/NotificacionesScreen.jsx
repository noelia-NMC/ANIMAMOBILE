// src/screens/home/NotificacionesScreen.js
import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import {
  getInbox,
  deleteNotification,
  clearInbox,
  toggleRead,
} from '../../services/notificationInboxService';

const NotificacionesScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);

  const cargar = async () => {
    try {
      const data = await getInbox();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log('Error cargando inbox:', e);
      setItems([]);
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
      'Vaciar notificaciones',
      '¿Seguro que quieres eliminar todo el historial?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Vaciar',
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
      // marcar como leído cuando lo toco
      if (!item.read) {
        await toggleRead(item.id);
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

      // fallback si no hay screen
      Alert.alert('Notificación', 'No hay pantalla asociada a esta notificación.');
    } catch (e) {
      console.log('Error al navegar desde notificación:', e);
    }
  };

  const renderItem = ({ item }) => {
    const fecha = new Date(item.createdAt);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => goTo(item)}
        style={[styles.card, !item.read && styles.cardUnread]}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.title}</Text>
          {!!item.body && <Text style={styles.body}>{item.body}</Text>}
          <Text style={styles.meta}>{fecha.toLocaleString()}</Text>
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
          <Ionicons name="chevron-back" size={24} color="#111" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notificaciones</Text>

        <TouchableOpacity onPress={onClearAll} style={styles.clearBtn}>
          <Ionicons name="trash-bin-outline" size={20} color="#111" />
          <Text style={styles.clearText}>Vaciar</Text>
        </TouchableOpacity>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="notifications-off-outline" size={48} color="#999" />
          <Text style={styles.emptyText}>No tienes notificaciones aún.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 14 }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f7f9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backBtn: { padding: 6, marginRight: 6 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: '#111' },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  clearText: { fontSize: 14, fontWeight: '600', color: '#111' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { marginTop: 10, color: '#777' },

  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardUnread: { borderColor: '#42a8a1' },
  title: { fontSize: 15, fontWeight: '700', color: '#111' },
  body: { marginTop: 4, color: '#333' },
  meta: { marginTop: 6, color: '#888', fontSize: 12 },

  actions: { justifyContent: 'center', gap: 10 },
  iconBtn: { padding: 6 },
});

export default NotificacionesScreen;

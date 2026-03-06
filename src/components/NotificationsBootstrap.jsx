// Mobile/src/components/NotificationsBootstrap.jsx
import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import NotificationService from '../services/notificationService';

// ✅ NUEVO
import RescatesNearbyService from '../services/rescatesNearbyService';

const NotificationsBootstrap = () => {
  const navigation = useNavigation();

  useEffect(() => {
    let cleanupNotifs;
    let cleanupRescates;

    const init = async () => {
      // permisos + canal (eventos)
      await NotificationService.configurarNotificaciones();

      // listeners globales (guardan en bandeja)
      cleanupNotifs = NotificationService.configurarListenersNotificaciones(navigation);

      // ✅ watcher rescates cercanos (solo si switch rescates está ON)
      cleanupRescates = await RescatesNearbyService.start({ radiusKm: 2.5 });
    };

    init();

    return () => {
      if (typeof cleanupNotifs === 'function') cleanupNotifs();
      if (typeof cleanupRescates === 'function') cleanupRescates();
    };
  }, [navigation]);

  return null;
};

export default NotificationsBootstrap;

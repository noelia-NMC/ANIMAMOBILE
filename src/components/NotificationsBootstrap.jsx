import React, { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import NotificationService from '../services/notificationService';
import { upsertNotificationToInbox } from '../services/notificationInboxService';
import { navigationRef } from '../services/navigationService';

const NotificationsBootstrap = () => {
  useEffect(() => {
    let cleanupEvents;

    const handleNavigationFromData = (data = {}) => {
      try {
        const screen = data?.screen;

        if (!screen || !navigationRef.isReady()) return;

        if (screen === 'Eventos') {
          navigationRef.navigate('Eventos');
          return;
        }

        if (screen === 'RescatesMain') {
          navigationRef.navigate('RescatesMain', {
            focusRescateId: data?.rescateId || null,
          });
          return;
        }

        if (screen === 'CollarAlerts') {
          navigationRef.navigate('CollarAlerts');
          return;
        }

        if (screen === 'Collar') {
          navigationRef.navigate('Collar');
        }
      } catch (error) {
        console.log('Error navegando desde notificación:', error);
      }
    };

    const init = async () => {
      await NotificationService.configurarNotificaciones();
      cleanupEvents = NotificationService.configurarListenersNotificaciones(navigationRef);

      const subReceived = Notifications.addNotificationReceivedListener(async (notification) => {
        try {
          const content = notification?.request?.content;
          const title = content?.title || 'Notificación';
          const body = content?.body || '';
          const data = content?.data || {};

          if (data?.type === 'collar') {
            const alertType = data?.alertType ? String(data.alertType) : 'general';

            await upsertNotificationToInbox({
              externalId: `collar:${alertType}`,
              title,
              body,
              data,
              source: 'received',
              triggerDate: data?.createdAt || new Date().toISOString(),
            });
          }
        } catch (error) {
          console.log('Error guardando received del collar:', error);
        }
      });

      const subResponse = Notifications.addNotificationResponseReceivedListener(async (response) => {
        try {
          const content = response?.notification?.request?.content;
          const title = content?.title || 'Notificación';
          const body = content?.body || '';
          const data = content?.data || {};

          if (data?.type === 'collar') {
            const alertType = data?.alertType ? String(data.alertType) : 'general';

            await upsertNotificationToInbox({
              externalId: `collar:${alertType}`,
              title,
              body,
              data,
              source: 'tapped',
              triggerDate: data?.createdAt || new Date().toISOString(),
            });
          }

          handleNavigationFromData(data);
        } catch (error) {
          console.log('Error al abrir notificación:', error);
        }
      });

      const initialResponse = await Notifications.getLastNotificationResponseAsync();
      if (initialResponse?.notification?.request?.content?.data) {
        const initialData = initialResponse.notification.request.content.data;
        handleNavigationFromData(initialData);
      }

      return () => {
        subReceived.remove();
        subResponse.remove();
      };
    };

    let cleanupExtra;

    init().then((cleanup) => {
      cleanupExtra = cleanup;
    });

    return () => {
      if (typeof cleanupEvents === 'function') cleanupEvents();
      if (typeof cleanupExtra === 'function') cleanupExtra();
    };
  }, []);

  return null;
};

export default NotificationsBootstrap;
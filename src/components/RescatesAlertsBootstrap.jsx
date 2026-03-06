// src/components/RescatesAlertsBootstrap.jsx
import React, { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import RescateAlertsService from '../services/rescateAlertsService';
import { getMiPerfilUsuario } from '../services/userService';

const RescatesAlertsBootstrap = () => {
  const { settings } = useSettings();

  useEffect(() => {
    let canceled = false;

    const run = async () => {
      try {
        if (settings?.notifications?.rescates) {
          // para no notificar rescates que yo mismo cree (opcional)
          let myId = null;
          try {
            const perfil = await getMiPerfilUsuario();
            myId = perfil?.id ?? null;
          } catch {}

          if (!canceled) {
            await RescateAlertsService.start({
              radiusKm: 3,
              ignoreCreatorId: myId,
            });
          }
        } else {
          RescateAlertsService.stop();
        }
      } catch (e) {
        console.log('Error RescatesAlertsBootstrap:', e);
      }
    };

    run();

    return () => {
      canceled = true;
      RescateAlertsService.stop();
    };
  }, [settings?.notifications?.rescates]);

  return null;
};

export default RescatesAlertsBootstrap;

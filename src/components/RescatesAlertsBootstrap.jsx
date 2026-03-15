import React, { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import RescatesNearbyService from '../services/rescatesNearbyService';

const RescatesAlertsBootstrap = () => {
  const { settings } = useSettings();

  useEffect(() => {
    let canceled = false;

    const run = async () => {
      try {
        if (settings?.notifications?.rescates) {
          if (!canceled) {
            await RescatesNearbyService.start({
              radiusKm: 2,
            });
          }
        } else {
          RescatesNearbyService.stop();
        }
      } catch (e) {
        console.log('Error RescatesAlertsBootstrap:', e);
      }
    };

    run();

    return () => {
      canceled = true;
      RescatesNearbyService.stop();
    };
  }, [settings?.notifications?.rescates]);

  return null;
};

export default RescatesAlertsBootstrap;
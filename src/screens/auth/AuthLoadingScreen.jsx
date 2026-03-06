import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { getMisPerfiles } from '../../services/perfilMascotaService';
import HistorialService from '../../services/historialCollar';

const AuthLoadingScreen = ({ navigation }) => {
  const yaNavego = useRef(false);

  useEffect(() => {
    const bootstrapAsync = async () => {
      if (yaNavego.current) return;
      yaNavego.current = true;

      try {
        HistorialService.limpiarCache();

        const userToken = await AsyncStorage.getItem('userToken');
        const authMode = await AsyncStorage.getItem('authMode');

        if (!userToken || !authMode) {
          console.log('No hay sesión. Navegando a Welcome.');

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Welcome' }],
            })
          );
          return;
        }

        if (authMode === 'guest') {
          console.log('Sesión invitado detectada. Entrando a MainDrawer.');

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [
                {
                  name: 'MainDrawer',
                  params: {
                    screen: 'Inicio',
                    params: {
                      guestMode: true,
                    },
                  },
                },
              ],
            })
          );
          return;
        }

        console.log('Usuario autenticado. Verificando mascotas...');

        const misPerfiles = await getMisPerfiles();
        const perfiles = Array.isArray(misPerfiles) ? misPerfiles : [];
        const tieneMascotas = perfiles.length > 0;

        console.log(`Mascotas encontradas: ${perfiles.length}`);

        const collaresDetectados = [];
        const collaresDuplicados = [];

        perfiles.forEach((mascota) => {
          const collar = String(mascota?.collar_id || '')
            .trim()
            .toUpperCase();

          if (!collar) return;

          if (collaresDetectados.includes(collar)) {
            collaresDuplicados.push(collar);
          } else {
            collaresDetectados.push(collar);
          }
        });

        const tieneCollarVinculado = collaresDetectados.length > 0;

        console.log(`Collares vinculados: ${collaresDetectados.length}`);

        if (collaresDuplicados.length > 0) {
          console.warn('⚠️ Collares duplicados detectados:', collaresDuplicados);
        }

        if (!tieneCollarVinculado) {
          console.log('No hay collares vinculados. Limpiando cache.');
          HistorialService.limpiarCache();
          await AsyncStorage.removeItem('collaresActivos');
        } else {
          console.log('Collares activos:', collaresDetectados);

          try {
            await AsyncStorage.setItem(
              'collaresActivos',
              JSON.stringify(collaresDetectados)
            );
          } catch (err) {
            console.warn('No se pudo guardar cache de collares');
          }
        }

        if (tieneMascotas) {
          console.log('Entrando a la app principal');

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [
                {
                  name: 'MainDrawer',
                  params: {
                    screen: 'Inicio',
                    params: {
                      tieneCollarVinculado,
                      collares: collaresDetectados,
                    },
                  },
                },
              ],
            })
          );
        } else {
          console.log('No hay mascotas registradas');

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'RegistroMascota' }],
            })
          );
        }
      } catch (e) {
        console.error('Error durante carga inicial:', e);

        await AsyncStorage.multiRemove(['userToken', 'user', 'authMode', 'collaresActivos']);
        HistorialService.limpiarCache();

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        );
      }
    };

    const t = setTimeout(bootstrapAsync, 1200);
    return () => clearTimeout(t);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#42a8a1" />
      <Text style={styles.loadingText}>Cargando tu sesión...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6c757d',
  },
});

export default AuthLoadingScreen;
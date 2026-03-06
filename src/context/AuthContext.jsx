import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import http from '../services/http';

const AuthContext = createContext();

const GUEST_TOKEN = 'guest-session-token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authMode, setAuthMode] = useState(null); // 'auth' | 'guest' | null
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStorageData = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('userToken');
        const storedUser = await AsyncStorage.getItem('user');
        const storedAuthMode = await AsyncStorage.getItem('authMode');

        if (storedUser && storedAuthMode === 'guest') {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(GUEST_TOKEN);
          setAuthMode('guest');
          delete http.defaults.headers.common['Authorization'];
          console.log('AuthContext: Invitado cargado desde storage:', parsedUser);
        } else if (storedToken && storedUser && storedAuthMode === 'auth') {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);
          setAuthMode('auth');
          http.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          console.log('AuthContext: Usuario cargado desde storage:', parsedUser);
        } else {
          setUser(null);
          setToken(null);
          setAuthMode(null);
          delete http.defaults.headers.common['Authorization'];
        }
      } catch (e) {
        console.error('AuthContext: Error al cargar datos', e);
        await AsyncStorage.multiRemove(['userToken', 'user', 'authMode']);
      } finally {
        setLoading(false);
      }
    };

    loadStorageData();
  }, []);

  const login = async (userData, authToken) => {
    try {
      setUser(userData);
      setToken(authToken);
      setAuthMode('auth');

      http.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

      await AsyncStorage.setItem('user', JSON.stringify(userData));
      await AsyncStorage.setItem('userToken', authToken);
      await AsyncStorage.setItem('authMode', 'auth');

      console.log('AuthContext: Usuario logueado:', userData);
    } catch (error) {
      console.error('AuthContext: Error al guardar datos de login:', error);
    }
  };

  const loginAsGuest = async (nombreCompleto) => {
    try {
      const guestUser = {
        id: 'guest',
        nombre: nombreCompleto?.trim() || 'Invitado',
        guest: true,
      };

      setUser(guestUser);
      setToken(GUEST_TOKEN);
      setAuthMode('guest');

      delete http.defaults.headers.common['Authorization'];

      await AsyncStorage.setItem('user', JSON.stringify(guestUser));
      await AsyncStorage.setItem('userToken', GUEST_TOKEN);
      await AsyncStorage.setItem('authMode', 'guest');

      console.log('AuthContext: Invitado logueado:', guestUser);
    } catch (error) {
      console.error('AuthContext: Error al guardar datos de invitado:', error);
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      setToken(null);
      setAuthMode(null);

      delete http.defaults.headers.common['Authorization'];

      await AsyncStorage.multiRemove([
        'user',
        'userToken',
        'authMode',
        'welcomeShown',
        'perfilActivoId',
        'collaresActivos',
      ]);

      console.log('AuthContext: Usuario deslogueado');
    } catch (error) {
      console.error('AuthContext: Error al limpiar datos de logout:', error);
    }
  };

  const updateUser = async (updatedUserData) => {
    try {
      setUser(updatedUserData);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUserData));
    } catch (error) {
      console.error('AuthContext: Error al actualizar usuario:', error);
    }
  };

  const authContextValue = {
    user,
    token,
    authMode,
    isGuest: authMode === 'guest',
    isAuthenticated: !!user && (!!token || authMode === 'guest'),
    loading,
    login,
    loginAsGuest,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
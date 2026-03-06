import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API = axios.create({
  // casa noe laptop
   baseURL: 'http://192.168.100.23:4000/api',

  // casa brian laptop
  // baseURL: 'http://192.168.1.5:4000/api',

  // casa sara laptop
  // baseURL: 'http://192.168.0.16:4000/api',

  // movil noelia limitado
  // baseURL: 'http://172.26.57.73:4000/api',

  // movil noelia megas
  // baseURL: 'http://10.198.143.73:4000/api',

  // chico
  // baseURL: 'http://192.168.85.244:4000/api',

  timeout: 20000, // ✅ subo a 20s (a veces IA tarda)
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Request: token + log
API.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch (error) {
      console.error('Error obteniendo token:', error);
    }

    // ✅ debug útil
    console.log('HTTP →', config.method?.toUpperCase(), `${config.baseURL}${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response: log + manejo 401
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.log('HTTP ERROR →', error?.message, error?.response?.status);
    if (error?.response?.data) console.log('HTTP ERROR DATA →', error.response.data);

    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default API;

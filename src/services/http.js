import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// =======================================
// PRODUCCIÓN (Render)
// =======================================

const RENDER_API_URL = 'https://animabackend.onrender.com/api';


// =======================================
// IPs LOCALES (NO LAS BORRAMOS)
// =======================================

// casa noe laptop
const LOCAL_API_NOE = 'http://192.168.100.23:4000/api';

// casa brian laptop
const LOCAL_API_BRIAN = 'http://192.168.1.5:4000/api';

// casa sara laptop
const LOCAL_API_SARA = 'http://192.168.0.16:4000/api';

// movil noelia limitado
const LOCAL_API_MOVIL_LIMITADO = 'http://172.26.57.73:4000/api';

// movil noelia megas
const LOCAL_API_MOVIL_MEGAS = 'http://10.198.143.73:4000/api';

// chico
const LOCAL_API_CHICO = 'http://192.168.85.244:4000/api';


// =======================================
// URL ACTIVA
// =======================================

// PRODUCCIÓN
const BASE_URL = RENDER_API_URL;

// Si algún día quieres volver a local solo cambia esta línea:
// const BASE_URL = LOCAL_API_NOE;


// =======================================
// AXIOS
// =======================================

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// =======================================
// REQUEST
// =======================================

API.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

    } catch (error) {
      console.error('Error obteniendo token:', error);
    }

    console.log(
      'HTTP →',
      config.method?.toUpperCase(),
      `${config.baseURL}${config.url}`
    );

    return config;
  },
  (error) => Promise.reject(error)
);


// =======================================
// RESPONSE
// =======================================

API.interceptors.response.use(
  (response) => response,
  async (error) => {

    console.log('HTTP ERROR →', error?.message, error?.response?.status);

    if (error?.response?.data) {
      console.log('HTTP ERROR DATA →', error.response.data);
    }

    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('user');
    }

    return Promise.reject(error);
  }
);

export default API;
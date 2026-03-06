// Mobile/src/services/historialCollar.js - CORREGIDO PARA MÚLTIPLES USUARIOS + NORMALIZACIÓN °C
import { ref, push, get, onValue } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import { getMisPerfiles } from './perfilMascotaService';
import AsyncStorage from '@react-native-async-storage/async-storage';

class HistorialService {
  constructor() {
    this.HISTORIAL_PATH = 'AnimTech/historial';
    this.DEVICE_PATH = 'AnimTech/device01';
    this.activeListener = null;
    this.cachedMascotas = null;
    this.lastUserId = null;
  }

  // ----------------------------
  // Normalización de temperatura
  // ----------------------------
  // Objetivo: guardar SIEMPRE en °C
  // - si viene 27 => ok
  // - si viene 2734 => 27.34 (divide /100)
  // - si viene 0.23 => 23 (multiplica *100) (caso historial mal escalado)
  normalizarTempC(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;

    // ya está en °C típico
    if (n >= 10 && n <= 60) return n;

    // centi-grados (ej 2734 -> 27.34)
    if (n > 100) return n / 100;

    // quedó como 0.xx (ej 0.23 -> 23)
    if (n > 0 && n < 1.5) return n * 100;

    return n;
  }

  // ----------------------------
  // Usuario actual
  // ----------------------------
  async obtenerUsuarioActual() {
    try {
      const userToken = await AsyncStorage.getItem('userToken');
      if (!userToken) throw new Error('No hay usuario autenticado');

      // OJO: esto asume JWT. Si tu token NO es JWT, aquí debes ajustar.
      const payload = JSON.parse(atob(userToken.split('.')[1]));
      return payload.userId || payload.id || payload.sub;
    } catch (error) {
      console.error('❌ Error obteniendo usuario actual:', error);
      throw new Error('No se pudo obtener el usuario actual');
    }
  }

  // ----------------------------
  // Mascotas del usuario (caché)
  // ----------------------------
  async obtenerMascotasUsuario() {
    try {
      const usuarioActual = await this.obtenerUsuarioActual();

      if (this.lastUserId !== usuarioActual) {
        this.cachedMascotas = null;
        this.lastUserId = usuarioActual;
      }

      if (this.cachedMascotas) return this.cachedMascotas;

      const perfiles = await getMisPerfiles();
      this.cachedMascotas = perfiles || [];

      console.log(
        '🐕 Mascotas del usuario:',
        this.cachedMascotas.map(m => `${m.nombre} (ID: ${m.id})`)
      );
      return this.cachedMascotas;
    } catch (error) {
      console.error('❌ Error obteniendo mascotas del usuario:', error);
      return [];
    }
  }

  async obtenerNombreMascota(mascotaId = null, collarId = null) {
    try {
      const mascotas = await this.obtenerMascotasUsuario();
      if (mascotas.length === 0) return 'Mi mascota';

      let mascotaEncontrada = null;

      if (mascotaId) mascotaEncontrada = mascotas.find(m => m.id === mascotaId);
      if (!mascotaEncontrada && collarId) mascotaEncontrada = mascotas.find(m => m.collar_id === collarId);

      if (!mascotaEncontrada) {
        mascotaEncontrada = mascotas.find(m => m.collar_id && m.collar_id.trim() !== '');
      }

      if (!mascotaEncontrada) mascotaEncontrada = mascotas[0];

      const nombre = mascotaEncontrada?.nombre || 'Mi mascota';
      console.log('🎯 Mascota seleccionada:', nombre, 'ID:', mascotaEncontrada?.id, 'Collar:', mascotaEncontrada?.collar_id);
      return nombre;
    } catch (error) {
      console.error('❌ Error obteniendo nombre de mascota:', error);
      return 'Mi mascota';
    }
  }

  async obtenerMascotaConCollar() {
    try {
      const mascotas = await this.obtenerMascotasUsuario();

      const mascotaConCollar = mascotas.find(m => m.collar_id && m.collar_id.trim() !== '');
      if (mascotaConCollar) {
        console.log('🔗 Mascota con collar encontrada:', mascotaConCollar.nombre, 'Collar:', mascotaConCollar.collar_id);
        return mascotaConCollar;
      }

      if (mascotas.length > 0) {
        console.log('⚠️ No hay collar vinculado. Usando primera mascota:', mascotas[0].nombre);
        return mascotas[0];
      }

      return null;
    } catch (error) {
      console.error('❌ Error obteniendo mascota con collar:', error);
      return null;
    }
  }

  // ----------------------------
  // Guardado automático
  // ----------------------------
  async guardarDatosCollar(datosRaw) {
    try {
      const usuarioActual = await this.obtenerUsuarioActual();
      const mascotaConCollar = await this.obtenerMascotaConCollar();

      if (!mascotaConCollar) {
        console.log('⚠️ No hay mascota vinculada para guardar datos');
        return { success: false, error: 'No hay mascota vinculada' };
      }

      const ahora = new Date();
      const fecha = ahora.toISOString().split('T')[0];
      const timestamp = ahora.toISOString();

      // ✅ Temperaturas normalizadas a °C reales
      const tempMascotaC = this.normalizarTempC(datosRaw?.temperatura?.mascota ?? 0);
      const tempAmbienteC = this.normalizarTempC(datosRaw?.temperatura?.ambiente ?? 0);
      const diferenciaC = Number((tempMascotaC - tempAmbienteC).toFixed(2));

      // GPS (si viene 0,0 es “sin señal”, igual guardamos para trazabilidad)
      const lat = Number(datosRaw?.posicion?.latitud ?? 0);
      const lng = Number(datosRaw?.posicion?.longitud ?? 0);

      const registro = {
        temperatura: {
          mascota: tempMascotaC,
          ambiente: tempAmbienteC,
          diferencia: diferenciaC,
        },
        sonido: Number(datosRaw?.sonido ?? 0),
        ubicacion: {
          latitud: Number.isFinite(lat) ? lat : 0,
          longitud: Number.isFinite(lng) ? lng : 0,
          coordenadas:
            datosRaw?.posicion?.Coordenadas ||
            `${Number.isFinite(lat) ? lat : 0}, ${Number.isFinite(lng) ? lng : 0}`,
        },

        // Metadatos
        timestamp,
        fecha,
        hora: ahora.toTimeString().split(' ')[0],
        dispositivo: 'device01',
        usuarioId: usuarioActual,
        mascotaId: mascotaConCollar.id,
        mascotaNombre: mascotaConCollar.nombre,
        collarId: mascotaConCollar.collar_id || 'device01',
      };

      const rutaHistorial = `${this.HISTORIAL_PATH}/${usuarioActual}/${fecha}`;
      const historialRef = ref(db, rutaHistorial);

      await push(historialRef, registro);

      console.log('✅ Historial guardado:', {
        usuario: usuarioActual,
        mascota: mascotaConCollar.nombre,
        fecha,
        hora: registro.hora,
        tempMascotaC,
        tempAmbienteC,
        sonido: registro.sonido,
        gps: `${registro.ubicacion.latitud},${registro.ubicacion.longitud}`,
      });

      return { success: true, registro };
    } catch (error) {
      console.error('❌ Error guardando en Firebase:', error);
      return { success: false, error: error.message };
    }
  }

  iniciarGuardadoAutomatico() {
    console.log('🔄 Iniciando guardado automático...');

    const deviceRef = ref(db, this.DEVICE_PATH);

    this.activeListener = onValue(
      deviceRef,
      (snapshot) => {
        const data = snapshot.val();
        if (!data) return;

        // Guardar solo si hay algo razonable
        const hayTemp = data?.temperatura?.mascota !== undefined || data?.temperatura?.ambiente !== undefined;
        const haySonido = data?.sonido !== undefined;

        if (hayTemp || haySonido) {
          this.guardarDatosCollar(data);
        }
      },
      (error) => {
        console.error('❌ Error en monitoreo automático:', error);
      }
    );

    return this.activeListener;
  }

  detenerGuardadoAutomatico() {
    // Nota: onValue devuelve función en algunas libs; aquí solo limpiamos referencia
    if (this.activeListener) {
      this.activeListener = null;
      console.log('⏹️ Guardado automático detenido');
    }
  }

  // ----------------------------
  // Lectura por rango de fechas
  // ----------------------------
  async obtenerHistorialPorFechas(fechaInicio, fechaFin) {
    try {
      const usuarioActual = await this.obtenerUsuarioActual();
      const todos = [];

      const fIni = new Date(fechaInicio);
      const fFin = new Date(fechaFin);

      while (fIni <= fFin) {
        const fechaStr = fIni.toISOString().split('T')[0];
        const rutaFecha = `${this.HISTORIAL_PATH}/${usuarioActual}/${fechaStr}`;

        try {
          const snapshot = await get(ref(db, rutaFecha));
          if (snapshot.exists()) {
            const datosFecha = snapshot.val();
            Object.keys(datosFecha).forEach((key) => {
              todos.push({ id: key, ...datosFecha[key] });
            });
          }
        } catch (e) {
          // sin datos ese día
        }

        fIni.setDate(fIni.getDate() + 1);
      }

      todos.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return todos;
    } catch (error) {
      console.error('❌ Error obteniendo historial:', error);
      return [];
    }
  }

  async obtenerDatosPorFecha(fecha) {
    try {
      const usuarioActual = await this.obtenerUsuarioActual();
      const rutaFecha = `${this.HISTORIAL_PATH}/${usuarioActual}/${fecha}`;
      const snapshot = await get(ref(db, rutaFecha));

      if (!snapshot.exists()) return [];

      const datos = snapshot.val();
      const registros = Object.keys(datos).map((key) => ({ id: key, ...datos[key] }));
      registros.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return registros;
    } catch (error) {
      console.error('❌ Error obteniendo datos por fecha:', error);
      return [];
    }
  }

  async obtenerEstadisticas(fechaInicio, fechaFin) {
    try {
      const datos = await this.obtenerHistorialPorFechas(fechaInicio, fechaFin);
      if (!datos.length) {
        return { totalRegistros: 0, mensaje: 'No hay datos para el período seleccionado' };
      }

      const tempsMascota = datos.map(d => Number(d?.temperatura?.mascota)).filter(t => Number.isFinite(t) && t > 0);
      const tempsAmb = datos.map(d => Number(d?.temperatura?.ambiente)).filter(t => Number.isFinite(t) && t > 0);
      const sonidos = datos.map(d => Number(d?.sonido)).filter(s => Number.isFinite(s) && s >= 0);

      const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

      return {
        totalRegistros: datos.length,
        temperatura: {
          promedio: avg(tempsMascota),
          minima: tempsMascota.length ? Math.min(...tempsMascota) : 0,
          maxima: tempsMascota.length ? Math.max(...tempsMascota) : 0,
          promedioAmbiente: avg(tempsAmb),
        },
        sonido: {
          promedio: avg(sonidos),
          minimo: sonidos.length ? Math.min(...sonidos) : 0,
          maximo: sonidos.length ? Math.max(...sonidos) : 0,
        },
        periodo: { inicio: fechaInicio, fin: fechaFin },
      };
    } catch (error) {
      console.error('❌ Error calculando estadísticas:', error);
      return { error: 'Error al calcular estadísticas' };
    }
  }

  async prepararDatosReporte(fechaInicio, fechaFin) {
    try {
      const registros = await this.obtenerHistorialPorFechas(fechaInicio, fechaFin);
      const estadisticas = await this.obtenerEstadisticas(fechaInicio, fechaFin);
      const mascotaConCollar = await this.obtenerMascotaConCollar();

      return {
        registros,
        estadisticas,
        periodo: {
          inicio: fechaInicio,
          fin: fechaFin,
          totalDias: Math.ceil((new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24)) + 1,
        },
        metadatos: {
          fechaGeneracion: new Date().toISOString(),
          dispositivo: 'ANIMA Collar',
          version: '1.0.0',
          nombreMascota: mascotaConCollar?.nombre || 'Mi mascota',
          mascotaId: mascotaConCollar?.id,
          usuarioId: await this.obtenerUsuarioActual(),
          collarId: mascotaConCollar?.collar_id || 'device01',
        },
      };
    } catch (error) {
      console.error('❌ Error preparando datos para reporte:', error);
      return null;
    }
  }

  limpiarCache() {
    this.cachedMascotas = null;
    this.lastUserId = null;
    console.log('🧹 Caché limpiado');
  }
}

export default new HistorialService();

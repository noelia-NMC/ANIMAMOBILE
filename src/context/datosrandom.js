// Mobile/src/utils/llenarFirebaseConDatos.js
// SCRIPT PARA EJECUTAR UNA SOLA VEZ Y LLENAR FIREBASE CON DATOS REALES

import { ref, set, push } from 'firebase/database';
import { db } from '../config/firebaseConfig';

/**
 * GENERADOR DE DATOS REALISTAS PARA FIREBASE
 * Ejecuta una sola vez y tendrás historial completo en tu app
 */

class LlenadorFirebase {
  constructor() {
    // CONFIGURACIÓN INICIAL (Personaliza estos datos)
    this.MI_USUARIO_ID = '1'; 
    this.MI_MASCOTA = {
      id: 'mascota_real_001',
      nombre: 'Berlios',  // 👈 Cambia por el nombre real
      raza: 'Cachuchin',
      collar_id: 'device01'
    };
  }

  // Configurar usuario y mascota
  configurarUsuario(usuarioId, mascotaData) {
    this.MI_USUARIO_ID = usuarioId;
    this.MI_MASCOTA = { ...this.MI_MASCOTA, ...mascotaData };
  }

  // Genera temperatura corporal realista para mascotas
  generarTempMascota(hora, dia) {
    let base = 38.7; // Temperatura normal perro
    
    // Variación por hora del día
    if (hora >= 6 && hora <= 8) base += 0.2;   // Mañana activa
    if (hora >= 14 && hora <= 17) base += 0.4; // Tarde calurosa
    if (hora >= 22 || hora <= 5) base -= 0.2;  // Noche relajada
    
    // Variación aleatoria normal ±0.3°C
    const variacion = (Math.random() - 0.5) * 0.6;
    let temp = base + variacion;
    
    // 2% de casos con anomalías leves (para alertas)
    if (Math.random() < 0.02) {
      temp = Math.random() > 0.5 ? 37.3 : 39.6; // Hipotermia leve o fiebre leve
    }
    
    return Math.round(temp * 10) / 10; // 1 decimal
  }

  // Genera temperatura ambiente según Cochabamba
  generarTempAmbiente(hora, fecha) {
    const mes = new Date(fecha).getMonth() + 1;
    
    // Temperaturas típicas de Cochabamba por mes
    const basesPorMes = {
      1: 24, 2: 24, 3: 23, 4: 21, 5: 19, 6: 17,
      7: 18, 8: 20, 9: 23, 10: 25, 11: 26, 12: 25
    };
    
    let base = basesPorMes[mes] || 22;
    
    // Variación por hora del día
    if (hora >= 5 && hora <= 7) base -= 4;      // Amanecer fresco
    if (hora >= 12 && hora <= 15) base += 7;    // Mediodía caliente
    if (hora >= 18 && hora <= 19) base += 3;    // Tarde tibia
    if (hora >= 21 || hora <= 4) base -= 5;     // Noche fría
    
    // Variación aleatoria ±3°C
    const variacion = (Math.random() - 0.5) * 6;
    const temp = Math.max(8, Math.min(38, base + variacion));
    
    return Math.round(temp * 10) / 10;
  }

  // Genera nivel de sonido según comportamiento típico
  generarSonido(hora, diaSemana) {
    let base = 20; // Nivel base calmado
    
    // Patrones por hora del día
    if (hora >= 0 && hora <= 5) base = 8;     // Durmiendo profundo
    if (hora >= 6 && hora <= 8) base = 35;    // Despertando activo
    if (hora >= 9 && hora <= 11) base = 25;   // Mañana tranquila
    if (hora >= 12 && hora <= 14) base = 15;  // Siesta
    if (hora >= 15 && hora <= 18) base = 45;  // Tarde activa
    if (hora >= 19 && hora <= 21) base = 30;  // Noche moderada
    if (hora >= 22 && hora <= 23) base = 12;  // Preparando dormir
    
    // Fines de semana más activos
    if (diaSemana === 0 || diaSemana === 6) base += 8;
    
    // Variación aleatoria ±15
    const variacion = (Math.random() - 0.5) * 30;
    let sonido = base + variacion;
    
    // 3% de eventos especiales (visita, ruido, alerta, etc.)
    if (Math.random() < 0.03) {
      const eventos = [55, 68, 78, 85, 92]; // Diferentes niveles de alerta
      sonido = eventos[Math.floor(Math.random() * eventos.length)];
    }
    
    return Math.round(Math.max(0, Math.min(100, sonido)));
  }

  // Genera coordenadas GPS (Cochabamba como base)
  generarGPS(esEnCasa = true) {
    const baseLat = -17.381569;
    const baseLng = -66.165263;
    
    if (esEnCasa) {
      // En casa: variación de ±30 metros
      return {
        latitud: Math.round((baseLat + (Math.random() - 0.5) * 0.0006) * 1000000) / 1000000,
        longitud: Math.round((baseLng + (Math.random() - 0.5) * 0.0006) * 1000000) / 1000000
      };
    } else {
      // Paseando: variación de ±1.5km
      return {
        latitud: Math.round((baseLat + (Math.random() - 0.5) * 0.027) * 1000000) / 1000000,
        longitud: Math.round((baseLng + (Math.random() - 0.5) * 0.027) * 1000000) / 1000000
      };
    }
  }

  // Determina si está en casa según hora y día
  estaEnCasa(hora, diaSemana) {
    // Noche: 95% en casa
    if (hora >= 22 || hora <= 6) return Math.random() < 0.95;
    
    // Horario laboral lunes-viernes: 80% en casa
    if (diaSemana >= 1 && diaSemana <= 5 && hora >= 8 && hora <= 17) {
      return Math.random() < 0.8;
    }
    
    // Fines de semana: 60% en casa (más paseos)
    if ((diaSemana === 0 || diaSemana === 6) && hora >= 9 && hora <= 18) {
      return Math.random() < 0.6;
    }
    
    return Math.random() < 0.85; // Default: 85% en casa
  }

  // Crea un registro individual completo
  crearRegistro(fechaStr, hora, minuto = null) {
    const fecha = new Date(fechaStr);
    fecha.setHours(hora);
    fecha.setMinutes(minuto || Math.floor(Math.random() * 60));
    fecha.setSeconds(Math.floor(Math.random() * 60));
    
    const diaSemana = fecha.getDay();
    const esEnCasa = this.estaEnCasa(hora, diaSemana);
    
    const tempMascota = this.generarTempMascota(hora, fecha.getDate());
    const tempAmbiente = this.generarTempAmbiente(hora, fechaStr);
    const sonido = this.generarSonido(hora, diaSemana);
    const gps = this.generarGPS(esEnCasa);
    
    return {
      // Datos principales (formato exacto que espera tu CollarHistorialScreen)
      temperatura: {
        mascota: tempMascota,
        ambiente: tempAmbiente,
        diferencia: Math.round((tempMascota - tempAmbiente) * 10) / 10
      },
      sonido: sonido,
      ubicacion: {
        latitud: gps.latitud,
        longitud: gps.longitud,
        coordenadas: `${gps.latitud}, ${gps.longitud}`
      },
      
      // Metadatos (formato exacto de tu sistema)
      timestamp: fecha.toISOString(),
      fecha: fechaStr,
      hora: fecha.toTimeString().split(' ')[0],
      dispositivo: 'device01',
      usuarioId: this.MI_USUARIO_ID,
      mascotaId: this.MI_MASCOTA.id,
      mascotaNombre: this.MI_MASCOTA.nombre,
      collarId: this.MI_MASCOTA.collar_id
    };
  }

  // LLENAR FIREBASE CON DATOS DE MÚLTIPLES MESES
  async llenarFirebaseCompleto(mesesAtras = 4) {
    console.log('🚀 INICIANDO LLENADO MASIVO DE FIREBASE...');
    console.log(`📅 Generando ${mesesAtras} meses de datos para ${this.MI_MASCOTA.nombre}`);
    
    const hoy = new Date();
    const fechaInicio = new Date();
    fechaInicio.setMonth(hoy.getMonth() - mesesAtras);
    
    let totalRegistros = 0;
    let fechaActual = new Date(fechaInicio);
    
    // Procesar cada día
    while (fechaActual <= hoy) {
      const fechaStr = fechaActual.toISOString().split('T')[0];
      console.log(`📊 Procesando fecha: ${fechaStr}`);
      
      // Determinar cuántos registros por día (más en días recientes)
      const diasDesdeHoy = Math.ceil((hoy - fechaActual) / (1000 * 60 * 60 * 24));
      let registrosPorDia;
      
      if (diasDesdeHoy <= 7) registrosPorDia = 24;        // Última semana: cada hora
      else if (diasDesdeHoy <= 30) registrosPorDia = 16;   // Último mes: cada 1.5h
      else if (diasDesdeHoy <= 90) registrosPorDia = 12;   // Últimos 3 meses: cada 2h
      else registrosPorDia = 8;                            // Más antiguo: cada 3h
      
      // Generar registros para este día
      const horasDelDia = [];
      for (let i = 0; i < 24; i += Math.floor(24 / registrosPorDia)) {
        horasDelDia.push(i);
      }
      
      // Crear y guardar cada registro
      for (const hora of horasDelDia) {
        const registro = this.crearRegistro(fechaStr, hora);
        
        // Guardar en Firebase con la estructura exacta de tu app
        const rutaFirebase = `AnimTech/historial/${this.MI_USUARIO_ID}/${fechaStr}`;
        
        try {
          await push(ref(db, rutaFirebase), registro);
          totalRegistros++;
          
          // Progreso cada 100 registros
          if (totalRegistros % 100 === 0) {
            console.log(`✅ ${totalRegistros} registros guardados...`);
          }
          
        } catch (error) {
          console.error(`❌ Error en ${fechaStr}:`, error);
        }
        
        // Pausa pequeña para no saturar Firebase
        await new Promise(resolve => setTimeout(resolve, 30));
      }
      
      // Siguiente día
      fechaActual.setDate(fechaActual.getDate() + 1);
    }
    
    console.log(`🎉 ¡COMPLETADO! Total: ${totalRegistros} registros`);
    console.log(`📱 Ahora abre tu app y ve a Historial - ¡YA TIENES DATOS!`);
    
    return totalRegistros;
  }

  // MÉTODO RÁPIDO: Solo llenar el último mes con muchos datos
  async llenarUltimoMes() {
    console.log('⚡ LLENADO RÁPIDO: Solo último mes con datos densos');
    return await this.llenarFirebaseCompleto(1);
  }

  // MÉTODO DEMO: Llenar solo los últimos 7 días (para prueba rápida)
  async llenarUltimaSemana() {
    console.log('🏃‍♂️ DEMO RÁPIDO: Solo última semana');
    
    const hoy = new Date();
    let totalRegistros = 0;
    
    // Los últimos 7 días
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(hoy.getDate() - i);
      const fechaStr = fecha.toISOString().split('T')[0];
      
      console.log(`📊 Llenando: ${fechaStr}`);
      
      // 24 registros por día (cada hora)
      for (let hora = 0; hora < 24; hora++) {
        const registro = this.crearRegistro(fechaStr, hora);
        const rutaFirebase = `AnimTech/historial/${this.MI_USUARIO_ID}/${fechaStr}`;
        
        try {
          await push(ref(db, rutaFirebase), registro);
          totalRegistros++;
        } catch (error) {
          console.error(`❌ Error:`, error);
        }
        
        await new Promise(resolve => setTimeout(resolve, 20));
      }
    }
    
    console.log(`✅ Demo completado: ${totalRegistros} registros`);
    return totalRegistros;
  }

  // LLENAR SOLO HOY (para pruebas inmediatas)
  async llenarSoloHoy() {
    console.log('⚡ LLENADO ULTRA RÁPIDO: Solo hoy');
    
    const hoy = new Date();
    const fechaStr = hoy.toISOString().split('T')[0];
    let totalRegistros = 0;
    
    console.log(`📊 Llenando solo hoy: ${fechaStr}`);
    
    // Cada 2 horas desde las 00:00 hasta ahora
    const horaActual = hoy.getHours();
    for (let hora = 0; hora <= horaActual; hora += 2) {
      const registro = this.crearRegistro(fechaStr, hora);
      const rutaFirebase = `AnimTech/historial/${this.MI_USUARIO_ID}/${fechaStr}`;
      
      try {
        await push(ref(db, rutaFirebase), registro);
        totalRegistros++;
        console.log(`✅ Registro ${hora}:00 guardado`);
      } catch (error) {
        console.error(`❌ Error en hora ${hora}:`, error);
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`✅ Hoy completado: ${totalRegistros} registros`);
    return totalRegistros;
  }

  // LIMPIAR TODO (por si quieres empezar de nuevo)
  async limpiarTodo() {
    console.log('🧹 Limpiando todos los datos...');
    try {
      const ruta = `AnimTech/historial/${this.MI_USUARIO_ID}`;
      await set(ref(db, ruta), null);
      console.log('✅ Datos limpiados');
    } catch (error) {
      console.error('❌ Error limpiando:', error);
    }
  }
}

// CREAR INSTANCIA GLOBAL
const llenadorInstance = new LlenadorFirebase();

// 🎯 FUNCIONES EXPORTADAS PARA USAR EN CUALQUIER COMPONENTE:

/**
 * LLENAR 4 MESES COMPLETOS (Recomendado para presentación)
 */
export const llenarFirebaseCompleto = async (meses = 4, usuarioId = '1', mascotaData = null) => {
  if (usuarioId || mascotaData) {
    llenadorInstance.configurarUsuario(usuarioId, mascotaData || {});
  }
  return await llenadorInstance.llenarFirebaseCompleto(meses);
};

/**
 * DEMO RÁPIDO: Solo última semana
 */
export const llenarDemo = async (usuarioId = '1', mascotaData = null) => {
  const mascotaDefault = {
    id: 'mascota_demo',
    nombre: 'Berlios',
    raza: 'Cachuchin',
    collar_id: 'device01'
  };
  
  llenadorInstance.configurarUsuario(usuarioId, mascotaData || mascotaDefault);
  return await llenadorInstance.llenarUltimaSemana();
};

/**
 * SOLO HOY: Para pruebas inmediatas
 */
export const llenarSoloHoy = async (usuarioId = '1', mascotaData = null) => {
  if (usuarioId || mascotaData) {
    llenadorInstance.configurarUsuario(usuarioId, mascotaData || {});
  }
  return await llenadorInstance.llenarSoloHoy();
};

/**
 * LLENAR SOLO ÚLTIMO MES (Más rápido)
 */
export const llenarUltimoMes = async (usuarioId = '1', mascotaData = null) => {
  if (usuarioId || mascotaData) {
    llenadorInstance.configurarUsuario(usuarioId, mascotaData || {});
  }
  return await llenadorInstance.llenarUltimoMes();
};

/**
 * LIMPIAR TODO (por si algo sale mal)
 */
export const limpiarTodo = async (usuarioId = '1') => {
  if (usuarioId) {
    llenadorInstance.configurarUsuario(usuarioId, {});
  }
  return await llenadorInstance.limpiarTodo();
};

/**
 * CONFIGURAR DATOS DEL USUARIO (antes de llenar)
 */
export const configurarUsuario = (usuarioId, mascotaData) => {
  llenadorInstance.configurarUsuario(usuarioId, mascotaData);
};

// Exportar también la clase para uso avanzado
export { LlenadorFirebase };

// Exportación por defecto
export default llenadorInstance;
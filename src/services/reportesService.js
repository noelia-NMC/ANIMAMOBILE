import API from './http';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Buffer } from 'buffer';

const MIME_TYPES = {
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

const EXTENSIONS = {
  pdf: 'pdf',
  xlsx: 'xlsx',
};

const slugify = (text = '') =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .toLowerCase();

export const generarYCompartirReporte = async ({
  mascotaId = null,
  tipos = [],
  formato,
  rango,
  nombreMascota = 'general',
}) => {
  try {
    const token = await AsyncStorage.getItem('token');

    const response = await API.post(
      '/reportes',
      {
        mascotaId,
        tipos,
        formato,
        rango: {
          inicio:
            rango.inicio instanceof Date ? rango.inicio.toISOString() : rango.inicio,
          fin: rango.fin instanceof Date ? rango.fin.toISOString() : rango.fin,
        },
      },
      {
        responseType: 'arraybuffer',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: MIME_TYPES[formato],
        },
      }
    );

    const extension = EXTENSIONS[formato] || 'pdf';
    const safeName = slugify(nombreMascota || 'general');
    const tiposName = slugify((tipos || []).join('_') || 'reporte');
    const filename = `reporte_${tiposName}_${safeName}_${Date.now()}.${extension}`;
    const fileUri = FileSystem.documentDirectory + filename;

    const base64 = Buffer.from(response.data, 'binary').toString('base64');

    await FileSystem.writeAsStringAsync(fileUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const canShare = await Sharing.isAvailableAsync();

    if (!canShare) {
      return {
        success: true,
        message: 'Reporte generado, pero compartir no está disponible en este dispositivo.',
        uri: fileUri,
      };
    }

    await Sharing.shareAsync(fileUri, {
      mimeType: MIME_TYPES[formato],
      dialogTitle: 'Compartir reporte',
      UTI:
        formato === 'xlsx'
          ? 'org.openxmlformats.spreadsheetml.sheet'
          : 'com.adobe.pdf',
    });

    return {
      success: true,
      message: 'Reporte generado correctamente.',
      uri: fileUri,
    };
  } catch (error) {
    try {
      if (error?.response?.data) {
        const errorText = Buffer.from(error.response.data, 'binary').toString('utf8');

        try {
          const errorJson = JSON.parse(errorText);
          throw new Error(errorJson.message || 'No se pudo generar el reporte.');
        } catch {
          throw new Error(errorText || 'No se pudo generar el reporte.');
        }
      }

      if (error?.response?.data?.message) {
        throw new Error(error.response.data.message);
      }

      throw new Error(error.message || 'No se pudo generar el reporte.');
    } catch (parseError) {
      throw new Error(parseError.message || 'Ocurrió un error procesando el reporte.');
    }
  }
};
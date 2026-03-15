import API from './http';

// Obtener mis perfiles
export const getMisPerfiles = async () => {
  try {
    const response = await API.get('/perfiles-mascotas');
    return response.data;
  } catch (error) {
    console.error('Error en getMisPerfiles:', error.response?.data);
    throw error.response?.data || new Error('Error al obtener las mascotas');
  }
};

// Obtener contexto de clínica por perfil
export const getContextoClinicaPerfil = async (mascotaId) => {
  try {
    const response = await API.get(`/perfiles-mascotas/${mascotaId}/clinica-contexto`);
    return response.data;
  } catch (error) {
    console.error('Error en getContextoClinicaPerfil:', error.response?.data);
    throw error.response?.data || new Error('Error al obtener contexto de clínica');
  }
};

// Registrar perfil
export const registrarPerfilMascota = async (datosMascota) => {
  try {
    const response = await API.post('/perfiles-mascotas', datosMascota);
    return response.data;
  } catch (error) {
    console.error('Error en registrarPerfilMascota:', error.response?.data);
    throw error.response?.data || new Error('Error al registrar la mascota');
  }
};

// Actualizar perfil
export const actualizarPerfilMascota = async (mascotaId, formData) => {
  try {
    const response = await API.put(`/perfiles-mascotas/${mascotaId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error en actualizarPerfilMascota:', error.response?.data);
    throw error.response?.data || new Error('Error al actualizar la mascota');
  }
};

// Eliminar perfil
export const eliminarPerfilMascota = async (mascotaId) => {
  try {
    const response = await API.delete(`/perfiles-mascotas/${mascotaId}`);
    return response.data;
  } catch (error) {
    console.error('Error en eliminarPerfilMascota:', error.response?.data);
    throw error.response?.data || new Error('No se pudo eliminar la mascota.');
  }
};
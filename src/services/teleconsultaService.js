import API from './http';

// ===== PROPIETARIO =====
export const getTeleconsultasDelPropietario = () => {
  return API.get('/teleconsultas/propietario/mis-consultas');
};

export const crearTeleconsulta = ({ mascota_id, motivo }) => {
  return API.post('/teleconsultas', { mascota_id, motivo });
};

export const cancelarTeleconsulta = (consultaId) => {
  return API.put(`/teleconsultas/${consultaId}/cancelar`);
};

export const getTeleconsultaById = (consultaId) => {
  return API.get(`/teleconsultas/${consultaId}`);
};

// ===== VETERINARIO =====
export const getTeleconsultasDelVeterinario = () => {
  return API.get('/teleconsultas/veterinario/mis-consultas');
};

export const aceptarTeleconsulta = (consultaId, data) => {
  return API.put(`/teleconsultas/${consultaId}/aceptar`, data);
};

export const finalizarTeleconsulta = (consultaId) => {
  return API.put(`/teleconsultas/${consultaId}/finalizar`);
};
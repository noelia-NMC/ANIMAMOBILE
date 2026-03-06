// Mobile/src/services/passwordResetService.js
import API from './http';

export const forgotPassword = (email) =>
  API.post('/mobile/auth/forgot-password', { email });

export const resetPassword = (email, code, newPassword) =>
  API.post('/mobile/auth/reset-password', { email, code, newPassword });
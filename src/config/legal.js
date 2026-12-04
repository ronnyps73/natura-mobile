// src/config/legal.js
// Páginas públicas que pide Google Play. Las sirve el backend en /api/legal.
import { API_URL } from './api';

export const PRIVACY_URL = `${API_URL}/legal/privacidad`;
export const TERMS_URL = `${API_URL}/legal/terminos`;
export const DELETE_ACCOUNT_URL = `${API_URL}/legal/eliminar-cuenta`;
export const TERMS_VERSION = '1.0';

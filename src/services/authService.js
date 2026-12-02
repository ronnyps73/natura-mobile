// src/services/authService.js
import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export class AuthResponseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthResponseError';
  }
}

const leerRespuestaJson = async (response, accion) => {
  const body = await response.text();

  if (!body.trim()) {
    throw new AuthResponseError(
      `La API devolvió una respuesta vacía al ${accion} (HTTP ${response.status}).`
    );
  }

  try {
    return JSON.parse(body);
  } catch {
    throw new AuthResponseError(
      `La API no devolvió JSON válido al ${accion} (HTTP ${response.status}).`
    );
  }
};

// 🔴 LOG PARA VERIFICAR LA URL EN EL APK

export const authService = {
  // email, password y las dos casillas de consentimiento (términos y datos de salud)
  register: async (email, password, consentimiento = {}) => {
    try {
      const nombre = email.split('@')[0];
      const url = `${API_URL}/auth/register`;
      
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          nombre,
          password,
          aceptaTerminos: consentimiento.aceptaTerminos === true,
          aceptaDatosSalud: consentimiento.aceptaDatosSalud === true,
        }),
      });
      
      
      const data = await leerRespuestaJson(response, 'registrarse');
      
      // ✅ Guardar token si el registro fue exitoso
      if (data.success && data.data?.token) {
        await AsyncStorage.setItem('token', data.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.usuario));
      }
      
      return data;
    } catch (error) {
      console.error('❌ Error en register:', error);
      throw error;
    }
  },

  login: async (email, password) => {
    try {
      const url = `${API_URL}/auth/login`;
      
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      
      const data = await leerRespuestaJson(response, 'iniciar sesión');
      
      // ✅ Guardar token si el login fue exitoso
      if (data.success && data.data?.token) {
        await AsyncStorage.setItem('token', data.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.usuario));
      }
      
      return data;
    } catch (error) {
      console.error('❌ Error en login:', error);
      throw error;
    }
  },

  loginGoogle: async (googleToken, email, nombre) => {
    try {
      const url = `${API_URL}/auth/google`;
      
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ googleToken, email, nombre }),
      });
      
      
      const data = await leerRespuestaJson(response, 'iniciar sesión con Google');
      
      if (data.success && data.data?.token) {
        await AsyncStorage.setItem('token', data.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.usuario));
      }
      
      return data;
    } catch (error) {
      console.error('❌ Error en loginGoogle:', error);
      throw error;
    }
  },

  // ✅ Obtener token guardado
  getToken: async () => {
    const token = await AsyncStorage.getItem('token');
    return token;
  },

  // ✅ Obtener usuario guardado
  getUser: async () => {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // ✅ Eliminar la cuenta y todos sus datos (requisito de Google Play)
  eliminarCuenta: async () => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(`${API_URL}/auth/cuenta`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || 'No se pudo eliminar la cuenta');
    }
    await AsyncStorage.multiRemove(['token', 'user', 'pacienteId']);
    return data;
  },

  // ✅ Cerrar sesión
  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  },
};
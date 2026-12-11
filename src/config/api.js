// src/config/api.js
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// 🔴 LOG PARA VERIFICAR LA URL EN EL APK

// 🔥 CONFIGURACIÓN DE URLS
// Para producción, usar la IP del servidor Vultr
// Para desarrollo local, usar la IP de tu PC o localhost

const getBaseUrl = () => {
  // 🌐 WEB PUBLICADA (build de producción): usar la API del mismo dominio
  // donde está la página (ej: https://45.76.23.192.nip.io/api). Así funciona
  // con HTTPS sin CORS, y si mañana cambias de dominio no hay que tocar nada.
  // En desarrollo (expo start --web en localhost) sigue usando app.json.
  if (Platform.OS === 'web' && !__DEV__ && typeof window !== 'undefined') {
    const sameOrigin = `${window.location.origin}/api`;
    return sameOrigin;
  }

  // 🔥 Leer de app.json (extra) - PRIORIDAD 1
  const extraUrl = Constants.expoConfig?.extra?.API_URL;
  
  // 🔥 CAMBIAR AQUÍ LA IP DEL BACKEND EN PRODUCCIÓN - PRIORIDAD 2
  const PRODUCTION_URL = 'https://45.76.23.192.nip.io/api';
  
  // Desarrollo local (opcional, comentar si no se usa) - PRIORIDAD 3
  // En el celular (Expo Go) se usa la misma IP de la PC que sirve la app (Metro),
  // así no hay que cambiarla a mano si el router le asigna otra IP a la PC.
  const ipDeLaPC = "10.0.3.2";
  const DEV_URL = Platform.OS === 'web'
    ? `http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:3000/api`
    : `http://${ipDeLaPC}:3000/api`;


  // 📦 APK o app instalada (build de producción, __DEV__ = false): siempre la API de
  // producción, sin tener que comentar ni descomentar nada antes de generar el APK.
  // Con expo start / Expo Go (__DEV__ = true) se sigue usando el backend local de abajo.
  if (!__DEV__) {
    const urlProduccion = extraUrl || PRODUCTION_URL;
    return urlProduccion;
  }

  // ⛔ PRODUCCIÓN COMENTADA PARA PROBAR EN LOCAL
  // (Para usar el servidor de producción también en desarrollo: descomentar este bloque
  // y comentar el bloque de DESARROLLO LOCAL de abajo.)
  //
  // // ✅ PRIORIDAD 1: Usar URL de app.json si existe
  // if (extraUrl) {
  //   return extraUrl;
  // }
  //
  // // ✅ PRIORIDAD 2: Usar URL de PRODUCCIÓN (VULTR)
  // return PRODUCTION_URL;

  // ✅ USAR DESARROLLO LOCAL (backend en tu PC: C:\backend con npm run dev)
  return DEV_URL;
};

const API_URL = getBaseUrl();
const SERVER_URL = "http://10.0.3.2:3000";

export { API_URL, SERVER_URL };

// ... el resto del código igual

// export const endpoints = {
//   auth: {
//     login: `${API_URL}/auth/login`,
//     register: `${API_URL}/auth/register`,
//     google: `${API_URL}/auth/google`,
//     facebook: `${API_URL}/auth/facebook`,
//     verify: `${API_URL}/auth/verify`,
//   },
//   pacientes: {
//     perfil: `${API_URL}/pacientes/perfil`,
//     estadisticas: `${API_URL}/pacientes/estadisticas`,
//   },
//   evaluaciones: {
//     crear: `${API_URL}/evaluaciones`,
//     listar: `${API_URL}/evaluaciones`,
//     obtener: (id) => `${API_URL}/evaluaciones/${id}`,
//     eliminar: (id) => `${API_URL}/evaluaciones/${id}`,
//   },
//   laboratorios: {
//     crear: `${API_URL}/laboratorios`,
//     listar: `${API_URL}/laboratorios`,
//     obtener: (id) => `${API_URL}/laboratorios/${id}`,
//     actualizar: (id) => `${API_URL}/laboratorios/${id}`,
//     eliminar: (id) => `${API_URL}/laboratorios/${id}`,
//   },
//   ia: {
//     recomendacion: `${API_URL}/ia/recomendacion`,
//     recomendaciones: `${API_URL}/ia/recomendaciones`,
//     chat: `${API_URL}/ia/chat`,
//   },
//   recomendaciones: {
//     generar: `${API_URL}/recomendaciones/generar`,
//     obtener: (id) => `${API_URL}/recomendaciones/${id}`,
//     duda: (id) => `${API_URL}/recomendaciones/${id}/duda`,
//   },
//   archivos: {
//     subir: `${API_URL}/archivos`,
//     obtener: (pacienteId) => `${API_URL}/archivos/paciente/${pacienteId}`,
//     descargar: (id) => `${API_URL}/archivos/${id}/download`,
//   },
// };
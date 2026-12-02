// src/services/recordatoriosService.ts
// Recordatorios del plan diario con notificaciones LOCALES (expo-notifications): se
// programan en el mismo teléfono, sin servidor ni Firebase, y funcionan en Expo Go y en el
// APK. En la versión web no hay recordatorios (el paciente ve su avance dentro de la app).
import { Linking, LogBox, Platform } from 'react-native';
import type * as ExpoNotifications from 'expo-notifications';
import { avisosPendientes } from '../utils/planDiario';
import type { PlanDiario } from '../utils/planDiario';

// Expo Go (Android) avisa que ya no soporta notificaciones PUSH (las que manda un servidor).
// Esta app solo usa avisos locales, que sí funcionan ahí: se ocultan esos dos mensajes.
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

export const recordatoriosDisponibles = Platform.OS === 'android' || Platform.OS === 'ios';

// Desde Android 12, si la app no tiene el permiso "Alarmas y recordatorios", Android puede
// entregar los avisos hasta una hora tarde. En Android 12 y 13 viene activado al instalar;
// en Android 14 o más nuevo lo tiene que activar el usuario en los ajustes. Con el permiso,
// expo-notifications programa alarmas exactas (al volver a la app se reprograman solas).
const versionAndroid = Platform.OS === 'android' ? Number(Platform.Version) || 0 : 0;
export const alarmasExactasConfigurables = versionAndroid >= 31;
export const alarmasExactasHayQueActivar = versionAndroid >= 34;

// Abre la lista "Alarmas y recordatorios" de Android (ahí se activa NaturMD)
export async function abrirAjustesDeAlarmas(): Promise<void> {
  try {
    await Linking.sendIntent('android.settings.REQUEST_SCHEDULE_EXACT_ALARM');
  } catch {
    await Linking.openSettings();
  }
}

const CANAL = 'plan-diario';
const ORIGEN = 'plan-diario'; // marca en "data" para reconocer nuestros avisos
// El aviso de prueba lleva otra marca para que reprogramar el plan no lo borre
const ORIGEN_PRUEBA = 'plan-diario-prueba';

type Modulo = typeof ExpoNotifications;
let modulo: Modulo | null = null;

// El módulo se carga recién cuando se usa (nunca en web). Así los avisos de Expo Go de
// arriba ya están ocultos cuando se carga.
function notificaciones(): Modulo | null {
  if (!recordatoriosDisponibles) return null;
  if (!modulo) {
    try {
      modulo = require('expo-notifications') as Modulo;
    } catch (e: any) {
      return null;
    }
  }
  return modulo;
}

let configurado = false;

// Se llama una vez al abrir la app
export function configurarRecordatorios(): void {
  const n = notificaciones();
  if (!n || configurado) return;
  configurado = true;
  // Si llega un aviso con la app abierta, también se muestra (sin sonido)
  n.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function crearCanal(n: Modulo) {
  if (Platform.OS !== 'android') return;
  await n.setNotificationChannelAsync(CANAL, {
    name: 'Recordatorios de su plan',
    description: 'Tomas de la infusión y chequeo del día',
    importance: n.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#7EBAE4',
  });
}

export async function tienePermiso(): Promise<boolean> {
  const n = notificaciones();
  if (!n) return false;
  try {
    const p = await n.getPermissionsAsync();
    return p.granted || p.ios?.status === n.IosAuthorizationStatus.PROVISIONAL;
  } catch {
    return false;
  }
}

// Pide permiso para avisar. Se llama al tocar "Empezar mi plan", después de explicar para
// qué son los avisos. En Android 13+ la pregunta solo aparece si ya existe un canal.
export async function pedirPermiso(): Promise<boolean> {
  const n = notificaciones();
  if (!n) return false;
  try {
    await crearCanal(n);
    const actual = await n.getPermissionsAsync();
    if (actual.granted) return true;
    if (!actual.canAskAgain) return false;
    const respuesta = await n.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return respuesta.granted || respuesta.ios?.status === n.IosAuthorizationStatus.PROVISIONAL;
  } catch (e: any) {
    return false;
  }
}

async function cancelarDelPlan(n: Modulo) {
  const programados = await n.getAllScheduledNotificationsAsync();
  await Promise.all(
    programados
      .filter((p) => (p.content?.data as any)?.origen === ORIGEN)
      .map((p) => n.cancelScheduledNotificationAsync(p.identifier))
  );
}

async function reprogramar(plan: PlanDiario | null) {
  const n = notificaciones();
  if (!n) return;
  await cancelarDelPlan(n);
  const avisos = avisosPendientes(plan);
  if (!avisos.length || !(await tienePermiso())) return;
  await crearCanal(n);
  for (const aviso of avisos) {
    await n.scheduleNotificationAsync({
      content: {
        title: aviso.titulo,
        body: aviso.cuerpo,
        sound: true,
        data: { origen: ORIGEN, tipo: aviso.tipo },
      },
      trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: aviso.fecha, channelId: CANAL },
    });
  }
}

// "Probar un aviso": manda uno en unos segundos para ver cómo llegan en este teléfono
// (sirve para revisar permisos y el ahorro de batería). Devuelve false si no hay permiso.
export async function programarAvisoDePrueba(segundos = 60): Promise<boolean> {
  const n = notificaciones();
  if (!n || !(await pedirPermiso())) return false;
  await crearCanal(n);
  await n.scheduleNotificationAsync({
    content: {
      title: 'Aviso de prueba 🌿',
      body: 'Así le llegarán los recordatorios de su plan.',
      sound: true,
      data: { origen: ORIGEN_PRUEBA, tipo: 'prueba' },
    },
    trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + segundos * 1000), channelId: CANAL },
  });
  return true;
}

// Una reprogramación a la vez, para no duplicar avisos si se llama seguido
let cola: Promise<void> = Promise.resolve();
let espera: ReturnType<typeof setTimeout> | null = null;

// Borra los avisos del plan y programa los que faltan. Se llama al empezar o cambiar el
// plan, al marcar algo (con un pequeño retraso, por si marca varias cosas seguidas) y cada
// vez que se abre la app (así el aviso "¿Cómo sigue?" se ajusta). Puede recibir el plan o
// una función que lo lee: así se lee justo antes de programar y siempre es el más reciente.
export function reprogramarRecordatorios(
  plan: PlanDiario | null | (() => Promise<PlanDiario | null>),
  retrasoMs = 0
): void {
  if (!recordatoriosDisponibles) return;
  if (espera) clearTimeout(espera);
  espera = null;
  const ejecutar = () => {
    espera = null;
    cola = cola
      .then(async () => reprogramar(typeof plan === 'function' ? await plan() : plan))
      .catch(() => {});
  };
  if (retrasoMs > 0) espera = setTimeout(ejecutar, retrasoMs);
  else ejecutar();
}

// Al cerrar sesión: quita los avisos del plan de este teléfono
export async function cancelarRecordatorios(): Promise<void> {
  if (!recordatoriosDisponibles) return;
  if (espera) clearTimeout(espera);
  espera = null;
  cola = cola
    .then(async () => {
      const n = notificaciones();
      if (n) await cancelarDelPlan(n);
    })
    .catch(() => {});
  await cola;
}

// Al tocar un aviso del plan se llama a alTocar (abre "Hoy"), también cuando el aviso
// abrió la app que estaba cerrada. Devuelve la función para dejar de escuchar.
export function escucharToques(alTocar: () => void): () => void {
  const n = notificaciones();
  if (!n) return () => {};
  const revisar = (r: ExpoNotifications.NotificationResponse | null | undefined) => {
    if (!r || r.actionIdentifier !== n.DEFAULT_ACTION_IDENTIFIER) return;
    const origen = (r.notification.request.content.data as any)?.origen;
    if (origen !== ORIGEN && origen !== ORIGEN_PRUEBA) return;
    try {
      n.clearLastNotificationResponse();
    } catch {
      // versión sin esta función: no pasa nada
    }
    alTocar();
  };
  try {
    revisar(n.getLastNotificationResponse());
  } catch {
    // sin respuesta guardada
  }
  const suscripcion = n.addNotificationResponseReceivedListener(revisar);
  return () => suscripcion.remove();
}

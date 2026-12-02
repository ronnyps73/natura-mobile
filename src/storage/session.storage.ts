import type { UserSession } from '../types/session';
import { STORAGE_KEYS } from './keys';
import { storage } from './storage';

export async function getStoredSession(): Promise<UserSession | null> {
  const values = await storage.getMany([
    STORAGE_KEYS.token,
    STORAGE_KEYS.pacienteId,
    STORAGE_KEYS.usuario,
  ]);
  const token = values.get(STORAGE_KEYS.token);
  if (!token) return null;

  const usuarioJson = values.get(STORAGE_KEYS.usuario);
  const pacienteId = values.get(STORAGE_KEYS.pacienteId);

  return {
    token,
    pacienteId: pacienteId || null,
    usuario: usuarioJson ? JSON.parse(usuarioJson) : null,
  };
}

export async function saveStoredSession(
  token: string,
  pacienteId: string | null,
  usuario: unknown
): Promise<UserSession> {
  const usuarioJson = JSON.stringify(usuario);
  if (usuarioJson === undefined) {
    throw new Error('No se pudo guardar la información de la cuenta.');
  }

  await storage.setMany([
    [STORAGE_KEYS.token, token],
    [STORAGE_KEYS.pacienteId, pacienteId ?? ''],
    [STORAGE_KEYS.usuario, usuarioJson],
  ]);

  return { token, pacienteId, usuario };
}

export function clearStoredSession(): Promise<void> {
  return storage.removeMany([
    STORAGE_KEYS.token,
    STORAGE_KEYS.pacienteId,
    STORAGE_KEYS.usuario,
  ]);
}

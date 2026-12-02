import { STORAGE_KEYS } from './keys';
import { storage } from './storage';

export function getAppearanceSetting(): Promise<string | null> {
  return storage.get(STORAGE_KEYS.apariencia);
}

export function saveAppearanceSetting(mode: string): Promise<void> {
  return storage.set(STORAGE_KEYS.apariencia, mode);
}

import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  get: (key: string) => AsyncStorage.getItem(key),
  getMany: async (keys: string[]) => new Map(await AsyncStorage.multiGet(keys)),
  set: (key: string, value: string) => AsyncStorage.setItem(key, value),
  setMany: (entries: [string, string][]) => AsyncStorage.multiSet(entries),
  remove: (key: string) => AsyncStorage.removeItem(key),
  removeMany: (keys: string[]) => AsyncStorage.multiRemove(keys),
};

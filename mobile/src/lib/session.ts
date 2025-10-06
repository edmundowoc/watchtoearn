import AsyncStorage from '@react-native-async-storage/async-storage';
// dodaj zależność jeśli brak: expo install @react-native-async-storage/async-storage

const KEY = 'WTE_TOKEN';

export async function saveToken(t: string) {
  await AsyncStorage.setItem(KEY, t);
}
export async function getToken() {
  return await AsyncStorage.getItem(KEY);
}
export async function clearToken() {
  await AsyncStorage.removeItem(KEY);
}

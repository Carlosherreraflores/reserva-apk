import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVER_URL_KEY = '@reserva_cabanas_server_url';
// Default fallback: local network or emulator address
export const DEFAULT_SERVER_URL = 'http://192.168.1.50:3000/api';

export async function getServerUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(SERVER_URL_KEY);
    if (saved && saved.trim()) {
      return saved.trim();
    }
  } catch (e) {
    console.warn('Error reading server URL from storage', e);
  }
  return DEFAULT_SERVER_URL;
}

export async function saveServerUrl(url: string): Promise<void> {
  let cleanUrl = url.trim();
  // Strip trailing slash if present
  if (cleanUrl.endsWith('/')) {
    cleanUrl = cleanUrl.slice(0, -1);
  }
  // Ensure it ends with /api if not already
  if (!cleanUrl.endsWith('/api')) {
    cleanUrl = `${cleanUrl}/api`;
  }
  await AsyncStorage.setItem(SERVER_URL_KEY, cleanUrl);
}


import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVER_URL_KEY = '@reserva_cabanas_server_url';
// Default: Netlify serverless backend
export const DEFAULT_SERVER_URL = 'https://cabanasguanaquero.netlify.app/api';

export async function getServerUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(SERVER_URL_KEY);
    if (saved && saved.trim()) {
      const trimmed = saved.trim();
      // Migrate old local IP/port URLs to the Netlify backend automatically
      if (trimmed.startsWith('http://192.') || trimmed.startsWith('http://10.') || trimmed.startsWith('http://172.')) {
        return DEFAULT_SERVER_URL;
      }
      return trimmed;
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


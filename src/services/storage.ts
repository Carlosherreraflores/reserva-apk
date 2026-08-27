import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVER_URL_KEY = '@reserva_cabanas_server_url';
const TOKEN_KEY = '@reserva_cabanas_token';

// URL base del backend
export const DEFAULT_SERVER_URL = 'https://molecule-wiring-thermal.ngrok-free.dev/api';

export async function getServerUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(SERVER_URL_KEY);
    if (saved && saved.trim()) {
      const trimmed = saved.trim();
      // Migrate old local IP/port URLs to the default backend automatically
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

// ─────────────────────────────────────────────
// TOKEN JWT
// ─────────────────────────────────────────────

export async function getToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (e) {
    console.warn('Error reading token from storage', e);
    return null;
  }
}

export async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}


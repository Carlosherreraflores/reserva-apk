import { Cabin, Reservation, NotificationItem, ReservationStatus } from '../types';
import { getServerUrl, getToken, clearToken } from './storage';

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = await getServerUrl();
  const token = await getToken();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const res = await fetchWithTimeout(url, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  });

  if (res.status === 401) {
    await clearToken();
    throw new Error('UNAUTHORIZED');
  }

  if (!res.ok) {
    let errorMsg = `Error HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      if (errBody.error) errorMsg = errBody.error;
    } catch {
      // Ignored
    }
    throw new Error(errorMsg);
  }

  return res.json();
}

export const ApiService = {
  async login(username: string, password: string): Promise<{ token: string; expiresIn: string }> {
    const baseUrl = await getServerUrl();
    const url = `${baseUrl}/auth/login`;

    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({ username, password }),
    }, 8000);

    if (!res.ok) {
      const body = await res.json().catch(() => ({})) as { error?: string };
      throw new Error(body.error || `Error ${res.status}`);
    }
    return res.json();
  },

  async testConnection(customUrl?: string): Promise<{ ok: boolean; message?: string }> {
    try {
      let baseUrl = customUrl || (await getServerUrl());
      // Normalize: strip trailing slash, ensure ends with /api
      baseUrl = baseUrl.trim().replace(/\/+$/, '');
      if (!baseUrl.endsWith('/api')) baseUrl = `${baseUrl}/api`;

      const res = await fetchWithTimeout(
        `${baseUrl}/cabanas`,
        { headers: { 'ngrok-skip-browser-warning': 'true' } },
        5000
      );
      if (res.ok) {
        return { ok: true };
      }
      return { ok: false, message: `Respuesta inválida: ${res.status}` };
    } catch (err: any) {
      return { ok: false, message: err.message || 'No se pudo conectar con el servidor' };
    }
  },

  async getCabins(): Promise<Cabin[]> {
    return request<Cabin[]>('/cabanas');
  },

  async getReservations(estado?: ReservationStatus | 'todas'): Promise<Reservation[]> {
    const query = estado ? `?estado=${estado}` : '?estado=todas';
    const list = await request<any[]>(`/reservas${query}`);
    return list.map((item) => ({
      id: Number(item.id),
      cabinId: Number(item.cabinId || item.cabana_id),
      checkIn: item.checkIn || item.check_in,
      checkOut: item.checkOut || item.check_out,
      guestName: item.guestName || item.nombre_huesped || 'Huésped',
      phone: item.phone || item.telefono || '',
      whatsappJid: item.whatsappJid || item.whatsapp_jid,
      guests: Number(item.guests || item.personas || 1),
      notes: item.notes || item.notas || '',
      origen: item.origen || 'web',
      estado: item.estado as ReservationStatus,
      confirmadaPor: item.confirmadaPor || item.confirmada_por,
      confirmadaEn: item.confirmadaEn || item.confirmada_en,
      creadoEn: item.creadoEn || item.creado_en,
      cabinName: item.cabinName || item.cabana_nombre || `Cabaña ${item.cabinId || item.cabana_id}`,
      hue: item.hue ? Number(item.hue) : 200,
    }));
  },

  async getNotifications(): Promise<NotificationItem[]> {
    return request<NotificationItem[]>('/notificaciones');
  },

  async confirmReservation(id: number, confirmadaPor: string = 'App Android'): Promise<Reservation> {
    return request<Reservation>(`/reservas/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        estado: 'confirmada',
        confirmadaPor,
      }),
    });
  },

  async cancelReservation(id: number): Promise<void> {
    await request(`/reservas/${id}`, {
      method: 'DELETE',
    });
  },

  async createReservation(data: {
    cabinId: number;
    checkIn: string;
    checkOut: string;
    guestName: string;
    phone: string;
    guests: number;
    notes?: string;
  }): Promise<Reservation> {
    return request<Reservation>('/reservas', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};


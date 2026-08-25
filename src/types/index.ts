export interface Cabin {
  id: number;
  nombre: string;
  capacidad: number;
  hue: number;
  activa: boolean;
}

export type ReservationStatus = 'pendiente' | 'confirmada' | 'cancelada' | 'completada';

export interface Reservation {
  id: number;
  cabinId: number;
  checkIn: string;   // 'YYYY-MM-DD'
  checkOut: string;  // 'YYYY-MM-DD'
  guestName: string;
  phone: string;
  whatsappJid?: string;
  guests: number;
  notes?: string;
  origen?: string;
  estado: ReservationStatus;
  confirmadaPor?: string;
  confirmadaEn?: string;
  creadoEn?: string;
  cabinName: string;
  hue: number;
}

export interface NotificationItem {
  id: number;
  tipo: string;
  reserva_id: number;
  whatsapp_jid?: string;
  mensaje?: string;
  leida: boolean;
  resuelta: boolean;
  creado_en: string;
  nombre_huesped?: string;
  check_in?: string;
  check_out?: string;
  cabana_id?: number;
  personas?: number;
  reserva_estado?: ReservationStatus;
}


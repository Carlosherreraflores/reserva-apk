import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Reservation, Cabin } from '../types';
import { THEME } from '../constants/theme';
import { CabinBadge, StatusBadge } from './Badge';

interface Props {
  visible: boolean;
  dateStr: string | null; // 'YYYY-MM-DD'
  reservations: Reservation[];
  cabins: Cabin[];
  onClose: () => void;
}

export function DayDetailModal({ visible, dateStr, reservations, onClose }: Props) {
  if (!dateStr) return null;

  let formattedDate = dateStr;
  try {
    formattedDate = format(parseISO(dateStr), "EEEE, d 'de' MMMM yyyy", { locale: es });
  } catch {
    // Keep dateStr
  }

  // Filter reservations relevant for this date
  const dayBookings = reservations.filter((r) => {
    if (r.estado === 'cancelada') return false;
    return dateStr >= r.checkIn && dateStr <= r.checkOut;
  });

  const handleWhatsApp = (r: Reservation) => {
    let cleanPhone = r.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length === 9) cleanPhone = `56${cleanPhone}`;
    Linking.openURL(`https://wa.me/${cleanPhone}`).catch(() => {
      Alert.alert('Error', 'No se pudo abrir WhatsApp');
    });
  };

  const handleCall = (r: Reservation) => {
    if (!r.phone) return;
    Linking.openURL(`tel:${r.phone}`).catch(() => {
      Alert.alert('Error', 'No se pudo iniciar la llamada');
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Detalle del Día</Text>
              <Text style={styles.headerDate}>{formattedDate}</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close-circle" size={28} color={THEME.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {dayBookings.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="sunny-outline" size={44} color="#38bdf8" />
                <Text style={styles.emptyTitle}>Día completamente libre</Text>
                <Text style={styles.emptySubtitle}>No hay reservas registradas para esta fecha.</Text>
              </View>
            ) : (
              dayBookings.map((res) => {
                const isCheckIn = res.checkIn === dateStr;
                const isCheckOut = res.checkOut === dateStr;

                return (
                  <View key={res.id} style={styles.bookingItem}>
                    <View style={styles.bookingHeader}>
                      <CabinBadge name={res.cabinName} hue={res.hue} />
                      <StatusBadge status={res.estado} />
                    </View>

                    <View style={styles.tagRow}>
                      {isCheckIn && (
                        <View style={[styles.dayTag, styles.checkInTag]}>
                          <Ionicons name="enter-outline" size={14} color="#16a34a" />
                          <Text style={styles.checkInTagText}>Check-in Hoy</Text>
                        </View>
                      )}
                      {isCheckOut && (
                        <View style={[styles.dayTag, styles.checkOutTag]}>
                          <Ionicons name="exit-outline" size={14} color="#ea580c" />
                          <Text style={styles.checkOutTagText}>Check-out Hoy</Text>
                        </View>
                      )}
                      {!isCheckIn && !isCheckOut && (
                        <View style={[styles.dayTag, styles.stayTag]}>
                          <Ionicons name="bed-outline" size={14} color={THEME.colors.primary} />
                          <Text style={styles.stayTagText}>Huésped Hospedado</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.guestName}>{res.guestName}</Text>

                    <View style={styles.detailsRow}>
                      <View style={styles.detailItem}>
                        <Ionicons name="people-outline" size={14} color={THEME.colors.textMuted} />
                        <Text style={styles.detailText}>{res.guests} personas</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Ionicons name="calendar-outline" size={14} color={THEME.colors.textMuted} />
                        <Text style={styles.detailText}>
                          {res.checkIn} → {res.checkOut}
                        </Text>
                      </View>
                    </View>

                    {res.notes ? (
                      <Text style={styles.notesText}>📝 {res.notes}</Text>
                    ) : null}

                    <View style={styles.contactRow}>
                      <TouchableOpacity
                        style={styles.contactBtn}
                        onPress={() => handleWhatsApp(res)}
                      >
                        <Ionicons name="logo-whatsapp" size={16} color="#16a34a" />
                        <Text style={styles.contactBtnText}>WhatsApp</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.contactBtn}
                        onPress={() => handleCall(res)}
                      >
                        <Ionicons name="call-outline" size={16} color={THEME.colors.primary} />
                        <Text style={styles.contactBtnText}>Llamar ({res.phone})</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 35, 65, 0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: THEME.colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    padding: 20,
    ...THEME.shadow,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerDate: {
    fontSize: 17,
    fontWeight: '900',
    color: THEME.colors.text,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  scroll: {
    marginBottom: 10,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    textAlign: 'center',
  },
  bookingItem: {
    backgroundColor: THEME.colors.background,
    borderRadius: THEME.borderRadius.md,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  dayTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: THEME.borderRadius.sm,
  },
  checkInTag: {
    backgroundColor: '#dcfce7',
  },
  checkInTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  checkOutTag: {
    backgroundColor: '#ffedd5',
  },
  checkOutTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#c2410c',
  },
  stayTag: {
    backgroundColor: THEME.colors.primaryLight,
  },
  stayTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: THEME.colors.primaryDark,
  },
  guestName: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 6,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
  notesText: {
    fontSize: 12,
    color: '#475569',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: THEME.colors.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.sm,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  contactBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.text,
  },
});


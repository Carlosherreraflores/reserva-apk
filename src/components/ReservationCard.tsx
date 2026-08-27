import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { Reservation } from '../types';
import { THEME } from '../constants/theme';
import { CabinBadge, StatusBadge } from './Badge';

interface Props {
  reservation: Reservation;
  onConfirm?: (reservation: Reservation) => void;
  onCancel?: (reservation: Reservation) => void;
  onCancelReservation?: (reservation: Reservation) => void;
  onPress?: (reservation: Reservation) => void;
}

export function ReservationCard({ reservation, onConfirm, onCancel, onCancelReservation, onPress }: Props) {
  let nights = 1;
  let checkInFormatted = reservation.checkIn;
  let checkOutFormatted = reservation.checkOut;

  try {
    const inDate = parseISO(reservation.checkIn);
    const outDate = parseISO(reservation.checkOut);
    nights = Math.max(1, differenceInDays(outDate, inDate));
    checkInFormatted = format(inDate, "EEE d 'de' MMM", { locale: es });
    checkOutFormatted = format(outDate, "EEE d 'de' MMM", { locale: es });
  } catch {
    // Keep raw strings if parse fails
  }

  const handleWhatsApp = () => {
    let cleanPhone = reservation.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      Alert.alert('Aviso', 'No hay teléfono registrado para este huésped');
      return;
    }
    // Chile default country code 56 if length is 9
    if (cleanPhone.length === 9) {
      cleanPhone = `56${cleanPhone}`;
    }
    const message = encodeURIComponent(
      `¡Hola ${reservation.guestName}! Le escribimos de Cabañas Guanaquero con respecto a su reserva para el ${reservation.checkIn}.`
    );
    Linking.openURL(`https://wa.me/${cleanPhone}?text=${message}`).catch(() => {
      Alert.alert('Error', 'No se pudo abrir WhatsApp');
    });
  };

  const handleCall = () => {
    if (!reservation.phone) return;
    Linking.openURL(`tel:${reservation.phone}`).catch(() => {
      Alert.alert('Error', 'No se pudo iniciar la llamada');
    });
  };

  const isPending = reservation.estado === 'pendiente';

  return (
    <TouchableOpacity
      style={[styles.card, isPending && styles.pendingCard]}
      onPress={() => onPress && onPress(reservation)}
      activeOpacity={0.9}
    >
      <View style={styles.headerRow}>
        <View style={styles.guestInfo}>
          <Text style={styles.guestName}>{reservation.guestName}</Text>
          <View style={styles.phoneRow}>
            <Ionicons name="call-outline" size={13} color={THEME.colors.textMuted} />
            <Text style={styles.phone}>{reservation.phone}</Text>
          </View>
        </View>

        <StatusBadge status={reservation.estado} />
      </View>

      <View style={styles.divider} />

      <View style={styles.datesContainer}>
        <View style={styles.dateBlock}>
          <Text style={styles.dateLabel}>ENTRADA</Text>
          <Text style={styles.dateValue}>{checkInFormatted}</Text>
        </View>

        <View style={styles.nightsBadge}>
          <Ionicons name="moon" size={12} color={THEME.colors.primary} />
          <Text style={styles.nightsText}>{nights} {nights === 1 ? 'noche' : 'noches'}</Text>
        </View>

        <View style={[styles.dateBlock, { alignItems: 'flex-end' }]}>
          <Text style={styles.dateLabel}>SALIDA</Text>
          <Text style={styles.dateValue}>{checkOutFormatted}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <CabinBadge name={reservation.cabinName} hue={reservation.hue} />

        <View style={styles.metaItem}>
          <Ionicons name="people-outline" size={15} color={THEME.colors.textMuted} />
          <Text style={styles.metaText}>{reservation.guests} pers.</Text>
        </View>

        {reservation.origen && (
          <View style={styles.metaItem}>
            <Ionicons
              name={reservation.origen === 'bot' ? 'logo-whatsapp' : 'globe-outline'}
              size={14}
              color={reservation.origen === 'bot' ? '#25D366' : THEME.colors.primary}
            />
            <Text style={styles.metaText}>
              {reservation.origen === 'bot' ? 'WhatsApp Bot' : 'Web Directo'}
            </Text>
          </View>
        )}
      </View>

      {reservation.notes ? (
        <View style={styles.notesBox}>
          <Ionicons name="information-circle-outline" size={15} color={THEME.colors.textMuted} />
          <Text style={styles.notesText} numberOfLines={2}>
            {reservation.notes}
          </Text>
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <View style={styles.contactActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleWhatsApp} activeOpacity={0.7}>
            <Ionicons name="logo-whatsapp" size={18} color="#16a34a" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handleCall} activeOpacity={0.7}>
            <Ionicons name="call" size={18} color={THEME.colors.primary} />
          </TouchableOpacity>
        </View>

        {reservation.estado !== 'cancelada' && onCancelReservation && (
          <TouchableOpacity
            style={[styles.iconBtn, styles.iconBtnDanger]}
            onPress={() => onCancelReservation(reservation)}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={18} color={THEME.colors.danger} />
          </TouchableOpacity>
        )}
      </View>

        {isPending && (
          <View style={styles.decisionActions}>
            {onCancel && (
              <TouchableOpacity
                style={[styles.btnAction, styles.btnReject]}
                onPress={() => onCancel(reservation)}
                activeOpacity={0.8}
              >
                <Ionicons name="close-circle-outline" size={16} color={THEME.colors.danger} />
                <Text style={styles.btnRejectText}>Rechazar</Text>
              </TouchableOpacity>
            )}

            {onConfirm && (
              <TouchableOpacity
                style={[styles.btnAction, styles.btnApprove]}
                onPress={() => onConfirm(reservation)}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-circle" size={16} color={THEME.colors.white} />
                <Text style={styles.btnApproveText}>Aprobar</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    ...THEME.shadow,
  },
  pendingCard: {
    borderColor: '#fcd34d',
    backgroundColor: '#fffdf5',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  guestInfo: {
    flex: 1,
    marginRight: 10,
  },
  guestName: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 2,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  phone: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.border,
    marginVertical: 12,
  },
  datesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.colors.background,
    padding: 10,
    borderRadius: THEME.borderRadius.md,
    marginBottom: 12,
  },
  dateBlock: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: THEME.colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.colors.text,
    textTransform: 'capitalize',
  },
  nightsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: THEME.borderRadius.full,
  },
  nightsText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryDark,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: THEME.borderRadius.full,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
  notesBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#f1f5f9',
    padding: 8,
    borderRadius: THEME.borderRadius.sm,
    marginBottom: 12,
  },
  notesText: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  contactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: THEME.colors.background,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnDanger: {
    backgroundColor: THEME.colors.dangerLight,
    borderColor: '#fca5a5',
  },
  decisionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  btnAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: THEME.borderRadius.md,
  },
  btnReject: {
    backgroundColor: THEME.colors.dangerLight,
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  btnRejectText: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.colors.danger,
  },
  btnApprove: {
    backgroundColor: THEME.colors.success,
  },
  btnApproveText: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.colors.white,
  },
});


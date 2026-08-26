import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Reservation, Cabin } from '../types';
import { THEME } from '../constants/theme';
import { CalendarView } from '../components/CalendarView';

interface Props {
  reservations: Reservation[];
  cabins: Cabin[];
  loading: boolean;
  onRefresh: () => void;
}

export function CalendarioScreen({
  reservations,
  cabins,
  loading,
  onRefresh,
}: Props) {
  const confirmedCount = reservations.filter((r) => r.estado === 'confirmada').length;
  const pendingCount = reservations.filter((r) => r.estado === 'pendiente').length;
  const totalGuests = reservations
    .filter((r) => r.estado === 'confirmada')
    .reduce((sum, r) => sum + r.guests, 0);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={onRefresh}
          colors={[THEME.colors.primary]}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Calendario de Ocupación</Text>
        <Text style={styles.subtitle}>
          Visualiza la disponibilidad de cada cabaña y toca cualquier día para ver el detalle de huéspedes.
        </Text>
      </View>

      {/* Summary KPI Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderLeftColor: THEME.colors.primary }]}>
          <Ionicons name="shield-checkmark" size={18} color={THEME.colors.primary} />
          <Text style={styles.statValue}>{confirmedCount}</Text>
          <Text style={styles.statLabel}>Confirmadas</Text>
        </View>

        <View style={[styles.statCard, { borderLeftColor: THEME.colors.warning }]}>
          <Ionicons name="time" size={18} color={THEME.colors.warning} />
          <Text style={styles.statValue}>{pendingCount}</Text>
          <Text style={styles.statLabel}>Pendientes</Text>
        </View>

        <View style={[styles.statCard, { borderLeftColor: THEME.colors.success }]}>
          <Ionicons name="people" size={18} color={THEME.colors.success} />
          <Text style={styles.statValue}>{totalGuests}</Text>
          <Text style={styles.statLabel}>Huéspedes</Text>
        </View>
      </View>

      {loading && !reservations.length ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.loadingText}>Cargando calendario...</Text>
        </View>
      ) : (
        <CalendarView reservations={reservations} cabins={cabins} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: THEME.colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderLeftWidth: 4,
    ...THEME.shadow,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: THEME.colors.text,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  loadingContainer: {
    paddingVertical: 50,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
});


import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Reservation } from '../types';
import { THEME } from '../constants/theme';
import { ReservationCard } from '../components/ReservationCard';
import { ApiService } from '../services/api';

interface Props {
  reservations: Reservation[];
  loading: boolean;
  onRefresh: () => void;
  onSelectReservation?: (res: Reservation) => void;
}

type FilterType = 'todas' | 'confirmada' | 'pendiente' | 'cancelada';

export function ReservasScreen({
  reservations,
  loading,
  onRefresh,
  onSelectReservation,
}: Props) {
  const [filter, setFilter] = useState<FilterType>('confirmada');
  const [search, setSearch] = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);

  const filteredList = reservations.filter((r) => {
    if (filter !== 'todas' && r.estado !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const nameMatch = r.guestName.toLowerCase().includes(q);
      const phoneMatch = r.phone.includes(q);
      const cabinMatch = r.cabinName.toLowerCase().includes(q);
      if (!nameMatch && !phoneMatch && !cabinMatch) return false;
    }
    return true;
  });

  const handleCancelReservation = (res: Reservation) => {
    const doCancel = async () => {
      setCancelling(res.id);
      try {
        await ApiService.cancelReservation(res.id);
        onRefresh();
      } catch (err: any) {
        Alert.alert('Error', err.message || 'No se pudo cancelar la reserva');
      } finally {
        setCancelling(null);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`¿Cancelar la reserva de ${res.guestName} en ${res.cabinName}?`)) {
        doCancel();
      }
    } else {
      Alert.alert(
        'Cancelar reserva',
        `¿Estás seguro que deseas cancelar la reserva de ${res.guestName} en ${res.cabinName}?`,
        [
          { text: 'No', style: 'cancel' },
          { text: 'Sí, cancelar', style: 'destructive', onPress: doCancel },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Todas las Reservas</Text>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={THEME.colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre, teléfono o cabaña..."
            placeholderTextColor={THEME.colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={THEME.colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {(['confirmada', 'pendiente', 'cancelada', 'todas'] as FilterType[]).map((f) => {
            const isActive = filter === f;
            let label = 'Todas';
            if (f === 'confirmada') label = 'Confirmadas';
            if (f === 'pendiente') label = 'Pendientes';
            if (f === 'cancelada') label = 'Canceladas';

            return (
              <TouchableOpacity
                key={f}
                style={[styles.filterPill, isActive && styles.filterPillActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterPillText, isActive && styles.filterPillTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading && !reservations.length ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.loadingText}>Cargando reservas...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ReservationCard
              reservation={item}
              onPress={onSelectReservation}
              onCancelReservation={cancelling === item.id ? undefined : handleCancelReservation}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={onRefresh}
              colors={[THEME.colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={44} color={THEME.colors.textMuted} />
              <Text style={styles.emptyTitle}>Sin resultados</Text>
              <Text style={styles.emptySubtitle}>
                No se encontraron reservas con los filtros aplicados.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: THEME.colors.text,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: THEME.colors.text,
  },
  filterScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 6,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: THEME.borderRadius.full,
    backgroundColor: THEME.colors.card,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  filterPillActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
  filterPillTextActive: {
    color: '#ffffff',
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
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
});


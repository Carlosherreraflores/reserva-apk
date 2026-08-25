import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Reservation } from '../types';
import { THEME } from '../constants/theme';
import { ReservationCard } from '../components/ReservationCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { ApiService } from '../services/api';

interface Props {
  reservations: Reservation[];
  loading: boolean;
  onRefresh: () => void;
  onReservationUpdated: () => void;
}

export function PendientesScreen({
  reservations,
  loading,
  onRefresh,
  onReservationUpdated,
}: Props) {
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [processing, setProcessing] = useState(false);

  const pendingList = reservations.filter((r) => r.estado === 'pendiente');

  const handleApproveClick = (res: Reservation) => {
    setSelectedRes(res);
    setActionType('approve');
  };

  const handleRejectClick = (res: Reservation) => {
    setSelectedRes(res);
    setActionType('reject');
  };

  const handleConfirmAction = async () => {
    if (!selectedRes || !actionType) return;
    setProcessing(true);
    try {
      if (actionType === 'approve') {
        await ApiService.confirmReservation(selectedRes.id, 'App Android');
        Alert.alert('✅ Éxito', `Reserva de ${selectedRes.guestName} confirmada correctamente.`);
      } else {
        await ApiService.cancelReservation(selectedRes.id);
        Alert.alert('Reserva Rechazada', `La reserva de ${selectedRes.guestName} ha sido cancelada.`);
      }
      onReservationUpdated();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo procesar la acción');
    } finally {
      setProcessing(false);
      setSelectedRes(null);
      setActionType(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Reservas Pendientes</Text>
          <View style={styles.badgeCount}>
            <Text style={styles.badgeText}>{pendingList.length}</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>
          Solicitudes entrantes desde el bot de WhatsApp o panel web que requieren tu confirmación.
        </Text>
      </View>

      {loading && !reservations.length ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.loadingText}>Cargando solicitudes...</Text>
        </View>
      ) : (
        <FlatList
          data={pendingList}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ReservationCard
              reservation={item}
              onConfirm={handleApproveClick}
              onCancel={handleRejectClick}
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
              <View style={styles.emptyIconBg}>
                <Ionicons name="checkmark-done" size={48} color={THEME.colors.success} />
              </View>
              <Text style={styles.emptyTitle}>¡Todo al día!</Text>
              <Text style={styles.emptySubtitle}>
                No hay reservas pendientes de aprobación en este momento.
              </Text>
            </View>
          }
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        visible={!!selectedRes && !!actionType}
        title={actionType === 'approve' ? '¿Confirmar Reserva?' : '¿Rechazar Reserva?'}
        message={
          selectedRes
            ? actionType === 'approve'
              ? `¿Deseas confirmar la estadía de ${selectedRes.guestName} en ${selectedRes.cabinName} del ${selectedRes.checkIn} al ${selectedRes.checkOut}?`
              : `¿Estás seguro de que deseas rechazar y cancelar la solicitud de ${selectedRes.guestName}?`
            : ''
        }
        confirmText={
          processing
            ? 'Procesando...'
            : actionType === 'approve'
            ? 'Aprobar Reserva'
            : 'Rechazar'
        }
        type={actionType === 'approve' ? 'success' : 'danger'}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          if (!processing) {
            setSelectedRes(null);
            setActionType(null);
          }
        }}
      />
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
    paddingBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: THEME.colors.text,
  },
  badgeCount: {
    backgroundColor: THEME.colors.warning,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: THEME.borderRadius.full,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '900',
    color: THEME.colors.white,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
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
    paddingVertical: 60,
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: THEME.colors.successLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: THEME.colors.text,
  },
  emptySubtitle: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});


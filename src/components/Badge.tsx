import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME, getCabinColor } from '../constants/theme';
import { ReservationStatus } from '../types';

interface StatusBadgeProps {
  status: ReservationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  let bg = THEME.colors.primaryLight;
  let color = THEME.colors.primaryDark;
  let label: string = status;

  switch (status) {
    case 'confirmada':
      bg = THEME.colors.successLight;
      color = THEME.colors.success;
      label = 'Confirmada';
      break;
    case 'pendiente':
      bg = THEME.colors.warningLight;
      color = THEME.colors.warning;
      label = 'Pendiente';
      break;
    case 'cancelada':
      bg = THEME.colors.dangerLight;
      color = THEME.colors.danger;
      label = 'Cancelada';
      break;
    case 'completada':
      bg = '#e2e8f0';
      color = '#475569';
      label = 'Completada';
      break;
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: color }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

interface CabinBadgeProps {
  name: string;
  hue?: number;
}

export function CabinBadge({ name, hue = 200 }: CabinBadgeProps) {
  const c = getCabinColor(hue);
  return (
    <View style={[styles.badge, { backgroundColor: c.light, borderColor: c.border }]}>
      <View style={[styles.dot, { backgroundColor: c.primary }]} />
      <Text style={[styles.label, { color: c.text }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.borderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});

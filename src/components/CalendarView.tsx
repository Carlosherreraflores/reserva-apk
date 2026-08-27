import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { Reservation, Cabin } from '../types';
import { THEME, getCabinColor } from '../constants/theme';
import { DayDetailModal } from './DayDetailModal';

interface Props {
  reservations: Reservation[];
  cabins: Cabin[];
}

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function CalendarView({ reservations, cabins }: Props) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCabinId, setSelectedCabinId] = useState<number | 'all'>('all');
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToday = () => setCurrentMonth(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const handleDayPress = (date: Date) => {
    const dStr = format(date, 'yyyy-MM-dd');
    setSelectedDateStr(dStr);
    setModalVisible(true);
  };

  // Filter reservations based on active cabin
  const filteredReservations = reservations.filter((r) => {
    if (r.estado === 'cancelada') return false;
    if (selectedCabinId !== 'all' && r.cabinId !== selectedCabinId) return false;
    return true;
  });

  return (
    <View style={styles.container}>
      {/* Cabañas Filter Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cabinFilterBar}
      >
        <TouchableOpacity
          style={[
            styles.cabinChip,
            selectedCabinId === 'all' && styles.cabinChipActive,
          ]}
          onPress={() => setSelectedCabinId('all')}
        >
          <Text
            style={[
              styles.cabinChipText,
              selectedCabinId === 'all' && styles.cabinChipTextActive,
            ]}
          >
            Todas las Cabañas
          </Text>
        </TouchableOpacity>

        {cabins.map((cabin) => {
          const isSelected = selectedCabinId === cabin.id;
          const c = getCabinColor(cabin.hue);
          return (
            <TouchableOpacity
              key={cabin.id}
              style={[
                styles.cabinChip,
                isSelected && { backgroundColor: c.primary, borderColor: c.primary },
              ]}
              onPress={() => setSelectedCabinId(cabin.id)}
            >
              <View
                style={[
                  styles.cabinDot,
                  { backgroundColor: isSelected ? '#ffffff' : c.primary },
                ]}
              />
              <Text
                style={[
                  styles.cabinChipText,
                  isSelected && styles.cabinChipTextActive,
                ]}
              >
                {cabin.nombre}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Month Navigation */}
      <View style={styles.monthHeader}>
        <TouchableOpacity style={styles.navBtn} onPress={prevMonth}>
          <Ionicons name="chevron-back" size={22} color={THEME.colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={goToday} style={styles.monthTitleWrapper}>
          <Text style={styles.monthTitle}>
            {format(currentMonth, 'MMMM yyyy', { locale: es })}
          </Text>
          {!isSameMonth(currentMonth, new Date()) && (
            <View style={styles.todayIndicator}>
              <Text style={styles.todayText}>Ir a Hoy</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.navBtn} onPress={nextMonth}>
          <Ionicons name="chevron-forward" size={22} color={THEME.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Weekday Names */}
      <View style={styles.weekRow}>
        {WEEKDAYS.map((w, idx) => (
          <View key={idx} style={styles.weekCell}>
            <Text
              style={[
                styles.weekText,
                (idx === 5 || idx === 6) && styles.weekendText,
              ]}
            >
              {w}
            </Text>
          </View>
        ))}
      </View>

      {/* Day Cells Grid */}
      <View style={styles.daysGrid}>
        {days.map((day, idx) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isCurrMonth = isSameMonth(day, currentMonth);
          const isCurrentDay = isToday(day);

          // Find reservations for this day
          const dayBookings = filteredReservations.filter(
            (r) => dateStr >= r.checkIn && dateStr <= r.checkOut
          );

          const hasBookings = dayBookings.length > 0;

          return (
            <TouchableOpacity
              key={idx}
              style={[
                styles.dayCell,
                !isCurrMonth && styles.dayCellOutside,
                isCurrentDay && styles.dayCellToday,
                hasBookings && !isCurrentDay && styles.dayCellBooked,
              ]}
              onPress={() => handleDayPress(day)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayNum,
                  !isCurrMonth && styles.dayNumOutside,
                  isCurrentDay && styles.dayNumToday,
                ]}
              >
                {format(day, 'd')}
              </Text>

              {/* Occupancy dots / indicators */}
              <View style={styles.dotsContainer}>
                {dayBookings.slice(0, 3).map((b, bIdx) => {
                  const c = getCabinColor(b.hue);
                  const isCheckIn = b.checkIn === dateStr;
                  const isCheckOut = b.checkOut === dateStr;
                  const isPending = b.estado === 'pendiente';

                  return (
                    <View
                      key={bIdx}
                      style={[
                        styles.dotItem,
                        {
                          backgroundColor: isPending ? '#eab308' : c.primary,
                          borderStyle: isPending ? 'dashed' : 'solid',
                        },
                        isCheckIn && styles.dotCheckIn,
                        isCheckOut && styles.dotCheckOut,
                      ]}
                    />
                  );
                })}
                {dayBookings.length > 3 && (
                  <Text style={styles.moreCount}>+{dayBookings.length - 3}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#38bdf8' }]} />
          <Text style={styles.legendText}>Con reserva</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#eab308' }]} />
          <Text style={styles.legendText}>Pendiente</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#e2e8f0', borderColor: '#94a3b8', borderWidth: 1 }]} />
          <Text style={styles.legendText}>Libre</Text>
        </View>
      </View>

      {/* Day Detail Modal */}
      <DayDetailModal
        visible={modalVisible}
        dateStr={selectedDateStr}
        reservations={reservations}
        cabins={cabins}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.lg,
    padding: 14,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    ...THEME.shadow,
  },
  cabinFilterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 14,
  },
  cabinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: THEME.borderRadius.full,
    backgroundColor: THEME.colors.background,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  cabinChipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  cabinChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
  cabinChipTextActive: {
    color: '#ffffff',
  },
  cabinDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 6,
  },
  monthTitleWrapper: {
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: THEME.colors.text,
    textTransform: 'capitalize',
  },
  todayIndicator: {
    marginTop: 2,
    backgroundColor: THEME.colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.borderRadius.sm,
  },
  todayText: {
    fontSize: 10,
    fontWeight: '800',
    color: THEME.colors.primaryDark,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  weekRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
    paddingBottom: 6,
    marginBottom: 4,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekText: {
    fontSize: 12,
    fontWeight: '800',
    color: THEME.colors.textMuted,
  },
  weekendText: {
    color: THEME.colors.primary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    height: 52,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
    borderWidth: 0.5,
    borderColor: '#f1f5f9',
    borderRadius: 6,
  },
  dayCellOutside: {
    opacity: 0.28,
  },
  dayCellToday: {
    backgroundColor: THEME.colors.primaryLight,
    borderColor: THEME.colors.primary,
    borderWidth: 1.5,
  },
  dayCellBooked: {
    backgroundColor: '#e0f2fe',
    borderColor: '#38bdf8',
    borderWidth: 1,
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.text,
  },
  dayNumOutside: {
    color: THEME.colors.textMuted,
  },
  dayNumToday: {
    color: THEME.colors.primaryDark,
    fontWeight: '900',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 4,
    alignItems: 'center',
  },
  dotItem: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotCheckIn: {
    borderTopLeftRadius: 0,
  },
  dotCheckOut: {
    borderBottomRightRadius: 0,
  },
  moreCount: {
    fontSize: 8,
    fontWeight: '800',
    color: THEME.colors.textMuted,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
});


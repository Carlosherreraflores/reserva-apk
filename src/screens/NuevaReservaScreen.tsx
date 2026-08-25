import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cabin } from '../types';
import { THEME, getCabinColor } from '../constants/theme';
import { ApiService } from '../services/api';

// ─── Utilidades de fecha ───────────────────────────────────────────────────────

function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const DAYS_LABELS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

// ─── Componente DatePicker ─────────────────────────────────────────────────────

interface DatePickerProps {
  visible: boolean;
  title: string;
  minDate: string;        // YYYY-MM-DD — días anteriores deshabilitados
  selectedDate: string;   // YYYY-MM-DD o ''
  onSelect: (date: string) => void;
  onClose: () => void;
}

function DatePickerModal({ visible, title, minDate, selectedDate, onSelect, onClose }: DatePickerProps) {
  const today = new Date();
  const initDate = selectedDate ? parseDate(selectedDate) : (minDate ? parseDate(minDate) : today);
  const [viewYear, setViewYear] = useState(initDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initDate.getMonth());

  const minDateObj = minDate ? parseDate(minDate) : today;

  // Normalizar a medianoche para comparaciones
  const normalize = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Dom
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  // Construir grilla: celdas vacías + días del mes
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={dpStyles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={dpStyles.card}>
          {/* Título */}
          <Text style={dpStyles.title}>{title}</Text>

          {/* Navegación mes/año */}
          <View style={dpStyles.nav}>
            <TouchableOpacity onPress={prevMonth} style={dpStyles.navBtn}>
              <Ionicons name="chevron-back" size={20} color={THEME.colors.primary} />
            </TouchableOpacity>
            <Text style={dpStyles.navLabel}>
              {MONTHS_ES[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity onPress={nextMonth} style={dpStyles.navBtn}>
              <Ionicons name="chevron-forward" size={20} color={THEME.colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Cabecera días */}
          <View style={dpStyles.weekRow}>
            {DAYS_LABELS.map(d => (
              <Text key={d} style={dpStyles.weekLabel}>{d}</Text>
            ))}
          </View>

          {/* Grilla de días */}
          <View style={dpStyles.grid}>
            {cells.map((day, idx) => {
              if (!day) return <View key={`e-${idx}`} style={dpStyles.cell} />;

              const cellDate = normalize(new Date(viewYear, viewMonth, day));
              const minNorm = normalize(minDateObj);
              const disabled = cellDate < minNorm;
              const cellStr = toDateStr(cellDate);
              const isSelected = cellStr === selectedDate;

              return (
                <TouchableOpacity
                  key={cellStr}
                  style={[
                    dpStyles.cell,
                    isSelected && dpStyles.cellSelected,
                    disabled && dpStyles.cellDisabled,
                  ]}
                  onPress={() => { if (!disabled) { onSelect(cellStr); onClose(); } }}
                  disabled={disabled}
                >
                  <Text style={[
                    dpStyles.cellText,
                    isSelected && dpStyles.cellTextSelected,
                    disabled && dpStyles.cellTextDisabled,
                  ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Botón cerrar */}
          <TouchableOpacity style={dpStyles.closeBtn} onPress={onClose}>
            <Text style={dpStyles.closeBtnText}>Cancelar</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

interface Props {
  cabins: Cabin[];
  onReservationCreated: () => void;
}

export function NuevaReservaScreen({ cabins, onReservationCreated }: Props) {
  const [cabinId, setCabinId] = useState<number | null>(cabins[0]?.id || null);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);

  const todayStr = toDateStr(new Date());

  // Mínimo para check-out: día siguiente al check-in (o mañana si no hay check-in)
  const minCheckOut = checkIn
    ? toDateStr(new Date(parseDate(checkIn).getTime() + 86400000))
    : toDateStr(new Date(Date.now() + 86400000));

  const handleCheckInSelect = (date: string) => {
    setCheckIn(date);
    // Si el check-out ya elegido no es posterior al nuevo check-in, lo limpiamos
    if (checkOut && checkOut <= date) {
      setCheckOut('');
    }
  };

  const handleSubmit = async () => {
    if (!cabinId) {
      Alert.alert('Falta información', 'Por favor selecciona una cabaña.');
      return;
    }
    if (!guestName.trim()) {
      Alert.alert('Falta información', 'Ingresa el nombre del huésped.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Falta información', 'Ingresa un teléfono o WhatsApp de contacto.');
      return;
    }
    if (!checkIn) {
      Alert.alert('Falta información', 'Selecciona la fecha de check-in.');
      return;
    }
    if (!checkOut) {
      Alert.alert('Falta información', 'Selecciona la fecha de check-out.');
      return;
    }

    setSaving(true);
    try {
      await ApiService.createReservation({
        cabinId,
        guestName: guestName.trim(),
        phone: phone.trim(),
        checkIn,
        checkOut,
        guests: parseInt(guests) || 2,
        notes: notes.trim(),
      });

      Alert.alert('✅ Reserva Creada', `Se ha registrado la reserva para ${guestName}.`);
      setGuestName('');
      setPhone('');
      setCheckIn('');
      setCheckOut('');
      setNotes('');
      onReservationCreated();
    } catch (err: any) {
      Alert.alert('Error al guardar', err.message || 'No se pudo guardar la reserva');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>Nueva Reserva Directa</Text>
        <Text style={styles.subtitle}>
          Registra una reserva recibida por llamada telefónica o presencial.
        </Text>
      </View>

      {/* Cabaña Selector */}
      <Text style={styles.label}>SELECCIONA LA CABAÑA</Text>
      <View style={styles.cabinGrid}>
        {cabins.map((c) => {
          const isSelected = cabinId === c.id;
          const col = getCabinColor(c.hue);
          return (
            <TouchableOpacity
              key={c.id}
              style={[
                styles.cabinBtn,
                isSelected && { borderColor: col.primary, backgroundColor: col.light },
              ]}
              onPress={() => setCabinId(c.id)}
            >
              <View style={[styles.cabinDot, { backgroundColor: col.primary }]} />
              <Text
                style={[
                  styles.cabinBtnText,
                  isSelected && { color: col.text, fontWeight: '800' },
                ]}
              >
                {c.nombre}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Form Fields */}
      <Text style={styles.label}>DATOS DEL HUÉSPED</Text>
      <TextInput
        style={styles.input}
        placeholder="Nombre y Apellido"
        placeholderTextColor={THEME.colors.textMuted}
        value={guestName}
        onChangeText={setGuestName}
      />

      <TextInput
        style={styles.input}
        placeholder="Teléfono / WhatsApp (ej: +56912345678)"
        placeholderTextColor={THEME.colors.textMuted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      {/* Fechas */}
      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.label}>CHECK-IN</Text>
          <TouchableOpacity
            style={[styles.input, styles.dateBtn]}
            onPress={() => setShowCheckInPicker(true)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={checkIn ? THEME.colors.primary : THEME.colors.textMuted}
            />
            <Text style={[styles.dateBtnText, !checkIn && styles.datePlaceholder]}>
              {checkIn || 'Seleccionar'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.col}>
          <Text style={styles.label}>CHECK-OUT</Text>
          <TouchableOpacity
            style={[styles.input, styles.dateBtn]}
            onPress={() => setShowCheckOutPicker(true)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={checkOut ? THEME.colors.primary : THEME.colors.textMuted}
            />
            <Text style={[styles.dateBtnText, !checkOut && styles.datePlaceholder]}>
              {checkOut || 'Seleccionar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.label}>CANTIDAD DE HUÉSPEDES</Text>
      <TextInput
        style={styles.input}
        placeholder="2"
        placeholderTextColor={THEME.colors.textMuted}
        value={guests}
        onChangeText={setGuests}
        keyboardType="numeric"
      />

      <Text style={styles.label}>NOTAS U OBSERVACIONES (OPCIONAL)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Abono realizado, hora estimada de llegada, etc."
        placeholderTextColor={THEME.colors.textMuted}
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity
        style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={saving}
        activeOpacity={0.8}
      >
        {saving ? (
          <ActivityIndicator color={THEME.colors.white} />
        ) : (
          <>
            <Ionicons name="checkmark-circle-outline" size={20} color={THEME.colors.white} />
            <Text style={styles.submitBtnText}>Confirmar y Guardar Reserva</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Calendarios */}
      <DatePickerModal
        visible={showCheckInPicker}
        title="Fecha de Check-In"
        minDate={todayStr}
        selectedDate={checkIn}
        onSelect={handleCheckInSelect}
        onClose={() => setShowCheckInPicker(false)}
      />

      <DatePickerModal
        visible={showCheckOutPicker}
        title="Fecha de Check-Out"
        minDate={minCheckOut}
        selectedDate={checkOut}
        onSelect={setCheckOut}
        onClose={() => setShowCheckOutPicker(false)}
      />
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
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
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
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: THEME.colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 8,
  },
  cabinGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  cabinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.colors.card,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
  },
  cabinDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cabinBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.text,
  },
  input: {
    backgroundColor: THEME.colors.card,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: THEME.colors.text,
    marginBottom: 10,
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateBtnText: {
    fontSize: 15,
    color: THEME.colors.text,
    flex: 1,
  },
  datePlaceholder: {
    color: THEME.colors.textMuted,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.colors.primary,
    height: 52,
    borderRadius: THEME.borderRadius.md,
    marginTop: 16,
    ...THEME.shadow,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.colors.white,
  },
});

// ─── Estilos del DatePicker ────────────────────────────────────────────────────

const dpStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.lg,
    padding: 20,
    width: '100%',
    maxWidth: 340,
    ...THEME.shadow,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navBtn: {
    padding: 6,
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: THEME.colors.primaryLight,
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.text,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  cellSelected: {
    backgroundColor: THEME.colors.primary,
    borderRadius: 999,
  },
  cellDisabled: {
    opacity: 0.25,
  },
  cellText: {
    fontSize: 14,
    color: THEME.colors.text,
    fontWeight: '500',
  },
  cellTextSelected: {
    color: THEME.colors.white,
    fontWeight: '800',
  },
  cellTextDisabled: {
    color: THEME.colors.textMuted,
  },
  closeBtn: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: THEME.colors.background,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
});


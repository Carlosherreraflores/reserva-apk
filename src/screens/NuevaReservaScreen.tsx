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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cabin } from '../types';
import { THEME, getCabinColor } from '../constants/theme';
import { ApiService } from '../services/api';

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
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
      Alert.alert(
        'Formato de fecha inválido',
        'Las fechas deben tener el formato AAAA-MM-DD (ejemplo: 2026-09-15).'
      );
      return;
    }
    if (checkOut <= checkIn) {
      Alert.alert('Error en fechas', 'La fecha de salida debe ser posterior a la de entrada.');
      return;
    }

    setSaving(true);
    try {
      await ApiService.createReservation({
        cabinId,
        guestName: guestName.trim(),
        phone: phone.trim(),
        checkIn: checkIn.trim(),
        checkOut: checkOut.trim(),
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

      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.label}>CHECK-IN (AAAA-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="2026-09-10"
            placeholderTextColor={THEME.colors.textMuted}
            value={checkIn}
            onChangeText={setCheckIn}
          />
        </View>

        <View style={styles.col}>
          <Text style={styles.label}>CHECK-OUT (AAAA-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="2026-09-15"
            placeholderTextColor={THEME.colors.textMuted}
            value={checkOut}
            onChangeText={setCheckOut}
          />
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


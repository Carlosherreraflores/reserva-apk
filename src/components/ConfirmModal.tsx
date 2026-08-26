import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'primary' | 'danger' | 'success';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  type = 'primary',
  onConfirm,
  onCancel,
}: Props) {
  let btnBg = THEME.colors.primary;
  let iconName: any = 'help-circle-outline';
  let iconColor = THEME.colors.primary;

  if (type === 'danger') {
    btnBg = THEME.colors.danger;
    iconName = 'alert-circle-outline';
    iconColor = THEME.colors.danger;
  } else if (type === 'success') {
    btnBg = THEME.colors.success;
    iconName = 'checkmark-circle-outline';
    iconColor = THEME.colors.success;
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.iconRow}>
            <View style={[styles.iconWrapper, { backgroundColor: `${iconColor}15` }]}>
              <Ionicons name={iconName} size={32} color={iconColor} />
            </View>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.cancelBtn]}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, { backgroundColor: btnBg }]}
              onPress={onConfirm}
              activeOpacity={0.8}
            >
              <Text style={styles.confirmText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 35, 65, 0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.lg,
    padding: 22,
    alignItems: 'center',
    ...THEME.shadow,
  },
  iconRow: {
    marginBottom: 14,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: THEME.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: THEME.colors.background,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.white,
  },
});


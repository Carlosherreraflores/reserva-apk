import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';
import { ServerConfigModal } from './ServerConfigModal';

interface Props {
  connected: boolean;
  onRefreshNeeded?: () => void;
}

export function Header({ connected, onRefreshNeeded }: Props) {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <>
      <View style={styles.header}>
        <View style={styles.brandContainer}>
          <Text style={styles.logo}>🐚</Text>
          <View>
            <Text style={styles.title}>Cabañas Guanaquero</Text>
            <Text style={styles.subtitle}>Gestión Móvil de Reservas</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.serverChip, connected ? styles.serverOnline : styles.serverOffline]}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={[styles.statusDot, connected ? styles.dotOnline : styles.dotOffline]} />
          <Ionicons
            name="server-outline"
            size={14}
            color={connected ? '#0c3d22' : '#7f1d1d'}
          />
        </TouchableOpacity>
      </View>

      <ServerConfigModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSaved={() => {
          if (onRefreshNeeded) onRefreshNeeded();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: THEME.colors.primaryDark,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    fontSize: 26,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#bcd9c4',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  serverChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.full,
  },
  serverOnline: {
    backgroundColor: '#7fd6a0',
  },
  serverOffline: {
    backgroundColor: '#fecaca',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dotOnline: {
    backgroundColor: '#15803d',
  },
  dotOffline: {
    backgroundColor: '#dc2626',
  },
});


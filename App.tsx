import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar as RNStatusBar,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Cabin, Reservation } from './src/types';
import { THEME } from './src/constants/theme';
import { ApiService } from './src/services/api';
import { getToken, clearToken } from './src/services/storage';
import { Header } from './src/components/Header';
import { LoginScreen } from './src/screens/LoginScreen';
import { PendientesScreen } from './src/screens/PendientesScreen';
import { CalendarioScreen } from './src/screens/CalendarioScreen';
import { ReservasScreen } from './src/screens/ReservasScreen';
import { NuevaReservaScreen } from './src/screens/NuevaReservaScreen';

type TabView = 'pendientes' | 'calendario' | 'reservas' | 'nueva';

export default function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentTab, setCurrentTab] = useState<TabView>('pendientes');
  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Test server connection & load cabins and reservations concurrently
      const [connRes, cabinsData, resData] = await Promise.allSettled([
        ApiService.testConnection(),
        ApiService.getCabins(),
        ApiService.getReservations('todas'),
      ]);

      if (connRes.status === 'fulfilled' && connRes.value.ok) {
        setConnected(true);
      } else {
        setConnected(false);
      }

      if (cabinsData.status === 'fulfilled') {
        setCabins(cabinsData.value);
      }

      if (resData.status === 'fulfilled') {
        setReservations(resData.value);
      }
    } catch (e: any) {
      // If token expired mid-session, force logout
      if (e?.message === 'UNAUTHORIZED') {
        await clearToken();
        setIsLoggedIn(false);
      }
      console.warn('Error loading data', e);
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check for stored token on mount — only start loading after auth is confirmed
  useEffect(() => {
    getToken().then((token) => {
      setIsLoggedIn(!!token);
      setAuthChecked(true);
    });
  }, []);

  // Load data + periodic refresh only when logged in
  useEffect(() => {
    if (!isLoggedIn) return;
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [isLoggedIn, loadData]);

  const handleLogout = useCallback(async () => {
    await clearToken();
    setIsLoggedIn(false);
    setCabins([]);
    setReservations([]);
    setConnected(false);
  }, []);

  const pendingCount = reservations.filter((r) => r.estado === 'pendiente').length;

  // Waiting for the token check before rendering anything
  if (!authChecked) return null;

  // Show login screen if not authenticated
  if (!isLoggedIn) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <LoginScreen onLoginSuccess={() => setIsLoggedIn(true)} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <RNStatusBar backgroundColor={THEME.colors.primaryDark} barStyle="light-content" />

        {/* Top App Header */}
        <Header connected={connected} onRefreshNeeded={loadData} onLogout={handleLogout} />

        {/* Active Screen View */}
        <View style={styles.mainContainer}>
          {currentTab === 'pendientes' && (
            <PendientesScreen
              reservations={reservations}
              loading={loading}
              onRefresh={loadData}
              onReservationUpdated={loadData}
            />
          )}

          {currentTab === 'calendario' && (
            <CalendarioScreen
              reservations={reservations}
              cabins={cabins}
              loading={loading}
              onRefresh={loadData}
            />
          )}

          {currentTab === 'reservas' && (
            <ReservasScreen
              reservations={reservations}
              loading={loading}
              onRefresh={loadData}
            />
          )}

          {currentTab === 'nueva' && (
            <NuevaReservaScreen
              cabins={cabins}
              onReservationCreated={() => {
                loadData();
                setCurrentTab('calendario');
              }}
            />
          )}
        </View>

        {/* Bottom Tab Navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity
            style={[styles.tabBtn, currentTab === 'pendientes' && styles.tabBtnActive]}
            onPress={() => setCurrentTab('pendientes')}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <Ionicons
                name={currentTab === 'pendientes' ? 'notifications' : 'notifications-outline'}
                size={22}
                color={currentTab === 'pendientes' ? THEME.colors.primary : THEME.colors.textMuted}
              />
              {pendingCount > 0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.tabLabel,
                currentTab === 'pendientes' && styles.tabLabelActive,
              ]}
            >
              Pendientes
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, currentTab === 'calendario' && styles.tabBtnActive]}
            onPress={() => setCurrentTab('calendario')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={currentTab === 'calendario' ? 'calendar' : 'calendar-outline'}
              size={22}
              color={currentTab === 'calendario' ? THEME.colors.primary : THEME.colors.textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                currentTab === 'calendario' && styles.tabLabelActive,
              ]}
            >
              Calendario
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, currentTab === 'reservas' && styles.tabBtnActive]}
            onPress={() => setCurrentTab('reservas')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={currentTab === 'reservas' ? 'list' : 'list-outline'}
              size={22}
              color={currentTab === 'reservas' ? THEME.colors.primary : THEME.colors.textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                currentTab === 'reservas' && styles.tabLabelActive,
              ]}
            >
              Reservas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, currentTab === 'nueva' && styles.tabBtnActive]}
            onPress={() => setCurrentTab('nueva')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={currentTab === 'nueva' ? 'add-circle' : 'add-circle-outline'}
              size={22}
              color={currentTab === 'nueva' ? THEME.colors.primary : THEME.colors.textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                currentTab === 'nueva' && styles.tabLabelActive,
              ]}
            >
              Nueva
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.primaryDark,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  mainContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.card,
    borderTopWidth: 1.5,
    borderTopColor: THEME.colors.border,
    paddingVertical: 8,
    paddingHorizontal: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabBtnActive: {},
  iconContainer: {
    position: 'relative',
  },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: THEME.colors.warning,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: {
    color: THEME.colors.white,
    fontSize: 10,
    fontWeight: '900',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.textMuted,
    marginTop: 3,
  },
  tabLabelActive: {
    color: THEME.colors.primary,
    fontWeight: '900',
  },
});

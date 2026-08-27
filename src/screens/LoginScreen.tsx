import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';
import { ApiService } from '../services/api';
import { saveToken, getServerUrl, DEFAULT_SERVER_URL } from '../services/storage';
import { ServerConfigModal } from '../components/ServerConfigModal';

interface Props {
  onLoginSuccess: () => void;
}

export function LoginScreen({ onLoginSuccess }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverModalVisible, setServerModalVisible] = useState(false);
  const [currentServerUrl, setCurrentServerUrl] = useState(DEFAULT_SERVER_URL);

  // Cargar la URL actual al montar para mostrarla en el pie
  useEffect(() => {
    getServerUrl().then(setCurrentServerUrl);
  }, [serverModalVisible]); // se actualiza al cerrar el modal

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setError('Ingresa usuario y contraseña');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { token } = await ApiService.login(username.trim(), password);
      await saveToken(token);
      onLoginSuccess();
    } catch (err: any) {
      if (err.message === 'UNAUTHORIZED' || err.message?.includes('incorrectos')) {
        setError('Usuario o contraseña incorrectos');
      } else {
        setError(err.message || 'No se pudo conectar con el servidor');
      }
    } finally {
      setLoading(false);
    }
  };

  // Trunca la URL para que no desborde en pantallas pequeñas
  const displayUrl = currentServerUrl.length > 42
    ? currentServerUrl.slice(0, 40) + '…'
    : currentServerUrl;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo / Brand */}
        <View style={styles.brand}>
          <Text style={styles.logo}>🐚</Text>
          <Text style={styles.title}>Cabañas Guanaquero</Text>
          <Text style={styles.subtitle}>Panel de administración</Text>
        </View>

        {/* Card de login */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Iniciar sesión</Text>

          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={THEME.colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Campo usuario */}
          <Text style={styles.label}>Usuario</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={18} color={THEME.colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={(t) => { setUsername(t); setError(null); }}
              placeholder="admin"
              placeholderTextColor={THEME.colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              editable={!loading}
            />
          </View>

          {/* Campo contraseña */}
          <Text style={styles.label}>Contraseña</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={18} color={THEME.colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.inputPassword]}
              value={password}
              onChangeText={(t) => { setPassword(t); setError(null); }}
              placeholder="••••••••"
              placeholderTextColor={THEME.colors.textMuted}
              secureTextEntry={!showPassword}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!loading}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={THEME.colors.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* Botón login */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={THEME.colors.white} size="small" />
            ) : (
              <>
                <Ionicons name="log-in-outline" size={20} color={THEME.colors.white} />
                <Text style={styles.loginBtnText}>Entrar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Configurar servidor — fuera de la card, al pie */}
        <TouchableOpacity
          style={styles.serverBtn}
          onPress={() => setServerModalVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="server-outline" size={15} color="rgba(255,255,255,0.55)" />
          <Text style={styles.serverBtnText} numberOfLines={1}>{displayUrl}</Text>
          <Ionicons name="pencil-outline" size={14} color="rgba(255,255,255,0.55)" />
        </TouchableOpacity>
      </ScrollView>

      {/* Modal de configuración de servidor */}
      <ServerConfigModal
        visible={serverModalVisible}
        onClose={() => setServerModalVisible(false)}
        onSaved={() => setServerModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.primaryDark,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 56,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: THEME.colors.white,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.lg,
    padding: 24,
    ...THEME.shadow,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: THEME.colors.text,
    marginBottom: 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.colors.dangerLight,
    borderWidth: 1.5,
    borderColor: THEME.colors.danger,
    borderRadius: THEME.borderRadius.md,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: THEME.colors.danger,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.colors.textMuted,
    marginBottom: 6,
    marginTop: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#fafbfc',
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 15,
    color: THEME.colors.text,
  },
  inputPassword: {
    paddingRight: 8,
  },
  eyeBtn: {
    padding: 4,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.borderRadius.md,
    height: 52,
    marginTop: 24,
  },
  loginBtnDisabled: {
    opacity: 0.7,
  },
  loginBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: THEME.colors.white,
  },
  serverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  serverBtnText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
  },
});

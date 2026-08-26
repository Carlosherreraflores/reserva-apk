import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';
import { getServerUrl, saveServerUrl, DEFAULT_SERVER_URL } from '../services/storage';
import { ApiService } from '../services/api';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function ServerConfigModal({ visible, onClose, onSaved }: Props) {
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message?: string } | null>(null);

  useEffect(() => {
    if (visible) {
      getServerUrl().then((u) => {
        setUrl(u);
        setTestResult(null);
      });
    }
  }, [visible]);

  const handleTest = async () => {
    if (!url.trim()) return;
    setTesting(true);
    setTestResult(null);
    const res = await ApiService.testConnection(url);
    setTesting(false);
    setTestResult(res);
  };

  const handleSave = async () => {
    if (!url.trim()) {
      Alert.alert('Error', 'Por favor ingresa una URL válida');
      return;
    }
    await saveServerUrl(url);
    onSaved();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="server-outline" size={22} color={THEME.colors.primary} />
              <Text style={styles.title}>Configurar Servidor</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={24} color={THEME.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            Ingresa la URL base del backend. Por defecto usa el servidor en Netlify:
          </Text>

          <TextInput
            style={styles.input}
            value={url}
            onChangeText={(text) => {
              setUrl(text);
              setTestResult(null);
            }}
            placeholder="https://cabanasguanaquero.netlify.app/api"
            placeholderTextColor={THEME.colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />

          <View style={styles.presetContainer}>
            <TouchableOpacity
              style={styles.presetBtn}
              onPress={() => setUrl('https://cabanasguanaquero.netlify.app/api')}
            >
              <Text style={styles.presetText}>Netlify (producción)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.presetBtn}
              onPress={() => setUrl(DEFAULT_SERVER_URL)}
            >
              <Text style={styles.presetText}>Predeterminado</Text>
            </TouchableOpacity>
          </View>

          {testResult && (
            <View
              style={[
                styles.resultBox,
                { backgroundColor: testResult.ok ? THEME.colors.successLight : THEME.colors.dangerLight },
              ]}
            >
              <Ionicons
                name={testResult.ok ? 'checkmark-circle' : 'alert-circle'}
                size={20}
                color={testResult.ok ? THEME.colors.success : THEME.colors.danger}
              />
              <Text
                style={[
                  styles.resultText,
                  { color: testResult.ok ? THEME.colors.success : THEME.colors.danger },
                ]}
              >
                {testResult.ok ? '¡Conexión exitosa con el servidor!' : `Fallo: ${testResult.message}`}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.btnOutline]}
              onPress={handleTest}
              disabled={testing}
            >
              {testing ? (
                <ActivityIndicator size="small" color={THEME.colors.primary} />
              ) : (
                <>
                  <Ionicons name="flash-outline" size={18} color={THEME.colors.primary} />
                  <Text style={styles.btnOutlineText}>Probar</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleSave}>
              <Ionicons name="save-outline" size={18} color={THEME.colors.white} />
              <Text style={styles.btnPrimaryText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(13, 35, 65, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.borderRadius.lg,
    padding: 22,
    ...THEME.shadow,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  description: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    lineHeight: 20,
    marginBottom: 14,
  },
  input: {
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: THEME.colors.text,
    backgroundColor: '#fafbfc',
    marginBottom: 10,
  },
  presetContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  presetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: THEME.colors.primaryLight,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.primaryDark,
  },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: THEME.borderRadius.md,
    marginBottom: 16,
  },
  resultText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: THEME.borderRadius.md,
  },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: THEME.colors.primary,
    backgroundColor: 'transparent',
  },
  btnOutlineText: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primary,
  },
  btnPrimary: {
    backgroundColor: THEME.colors.primary,
  },
  btnPrimaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.white,
  },
});


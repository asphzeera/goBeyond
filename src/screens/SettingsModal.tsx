import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { AIProvider } from '../types';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ visible, onClose }) => {
  const { settings, updateSettings, resetAll } = useApp();
  const [provider, setProvider] = useState<AIProvider>(settings.provider);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);

  const handleSave = async () => {
    try {
      await updateSettings({
        provider,
        apiKey: apiKey.trim(),
        model: model.trim() || (provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o-mini'),
      });
      Alert.alert('Sucesso', 'Configurações de IA salvas com sucesso!');
      onClose();
    } catch (e: any) {
      Alert.alert('Erro ao salvar', e.message);
    }
  };

  const handleResetData = () => {
    Alert.alert(
      'Reiniciar Objetivo',
      'Tem certeza de que deseja apagar o objetivo atual, a tarefa do dia e o histórico? Essa ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, reiniciar',
          style: 'destructive',
          onPress: async () => {
            await resetAll();
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Configurações de IA</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.description}>
              Configure sua chave de API para o motor de calibração do goBeyond fazer chamadas REST diretas ao modelo de IA.
            </Text>

            {/* Escolha do Provedor */}
            <Text style={styles.label}>Provedor de IA</Text>
            <View style={styles.providerRow}>
              <TouchableOpacity
                onPress={() => {
                  setProvider('gemini');
                  setModel('gemini-1.5-flash');
                }}
                style={[
                  styles.providerBtn,
                  provider === 'gemini' && styles.providerBtnSelected,
                ]}
              >
                <Text
                  style={[
                    styles.providerBtnText,
                    provider === 'gemini' && styles.providerBtnTextSelected,
                  ]}
                >
                  Google Gemini
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setProvider('openai');
                  setModel('gpt-4o-mini');
                }}
                style={[
                  styles.providerBtn,
                  provider === 'openai' && styles.providerBtnSelected,
                ]}
              >
                <Text
                  style={[
                    styles.providerBtnText,
                    provider === 'openai' && styles.providerBtnTextSelected,
                  ]}
                >
                  OpenAI
                </Text>
              </TouchableOpacity>
            </View>

            {/* Input da Chave de API */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Chave de API ({provider === 'gemini' ? 'Gemini API Key' : 'OpenAI Secret Key'})</Text>
              <TextInput
                style={styles.input}
                placeholder={provider === 'gemini' ? 'AIzaSy...' : 'sk-...'}
                placeholderTextColor={colors.textMuted}
                value={apiKey}
                onChangeText={setApiKey}
                secureTextEntry
                autoCapitalize="none"
              />
              <Text style={styles.keyHint}>
                {apiKey
                  ? '✓ Chave configurada no armazenamento seguro local.'
                  : 'ℹ Sem chave, o app utiliza calibração heurística local (modo offline).'}
              </Text>
            </View>

            {/* Modelo */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Modelo</Text>
              <TextInput
                style={styles.input}
                value={model}
                onChangeText={setModel}
                placeholder={provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o-mini'}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.buttonRow}>
              <Button title="Salvar Configurações" onPress={handleSave} />
            </View>

            {/* Zona de Perigo / Reset */}
            <Card style={styles.dangerCard}>
              <Text style={styles.dangerTitle}>Zona de Reinicialização</Text>
              <Text style={styles.dangerText}>
                Deseja recomeçar com outro hábito ou reiniciar os testes da malha fechada?
              </Text>
              <Button
                title="Reiniciar Todo o Progresso"
                variant="outline"
                textStyle={{ color: colors.danger }}
                style={{ borderColor: colors.danger, marginTop: 8 }}
                onPress={handleResetData}
              />
            </Card>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderColor: colors.surfaceBorder,
    borderTopWidth: 1,
    maxHeight: '88%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  scroll: {
    paddingBottom: 24,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  providerBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerBtnSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryLight,
  },
  providerBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  providerBtnTextSelected: {
    color: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 18,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: 12,
    padding: 14,
    color: colors.text,
    fontSize: 14,
  },
  keyHint: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  buttonRow: {
    marginVertical: 14,
  },
  dangerCard: {
    marginTop: 20,
    backgroundColor: '#1C1215',
    borderColor: '#381C20',
  },
  dangerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.danger,
    marginBottom: 4,
  },
  dangerText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
    marginBottom: 8,
  },
});

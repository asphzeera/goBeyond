import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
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

  const handleSelectProvider = (newProvider: AIProvider) => {
    setProvider(newProvider);
    if (newProvider === 'deepseek') {
      setModel('deepseek-chat');
    } else if (newProvider === 'gemini') {
      setModel('gemini-1.5-flash');
    } else {
      setModel('gpt-4o-mini');
    }
  };

  const handleSave = async () => {
    try {
      await updateSettings({
        provider,
        apiKey: apiKey.trim(),
        model: model.trim() || (provider === 'deepseek' ? 'deepseek-chat' : provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o-mini'),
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoid}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Motor de Inteligência</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.scroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.description}>
                Configure o motor pedagógico da IA. O goBeyond utiliza a API do DeepSeek para julgar sua evolução e criar os próximos passos da sua jornada de autodidatismo.
              </Text>

              {/* Escolha do Provedor */}
              <Text style={styles.label}>Provedor de IA</Text>
              <View style={styles.providerRow}>
                <TouchableOpacity
                  onPress={() => handleSelectProvider('deepseek')}
                  style={[
                    styles.providerBtn,
                    provider === 'deepseek' && styles.providerBtnSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.providerBtnText,
                      provider === 'deepseek' && styles.providerBtnTextSelected,
                    ]}
                  >
                    DeepSeek
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleSelectProvider('gemini')}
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
                    Gemini
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleSelectProvider('openai')}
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
                <Text style={styles.label}>
                  Chave de API ({provider === 'deepseek' ? 'DeepSeek Key' : provider === 'gemini' ? 'Gemini Key' : 'OpenAI Key'})
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder={provider === 'deepseek' ? 'sk-...' : provider === 'gemini' ? 'AIzaSy...' : 'sk-...'}
                  placeholderTextColor={colors.textMuted}
                  value={apiKey}
                  onChangeText={setApiKey}
                  secureTextEntry
                  autoCapitalize="none"
                />
                <Text style={styles.keyHint}>
                  {apiKey
                    ? '✓ Chave configurada no armazenamento local seguro.'
                    : 'ℹ Sem chave, o app utiliza o motor de julgamento heurístico local.'}
                </Text>
              </View>

              {/* Modelo */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Modelo</Text>
                <TextInput
                  style={styles.input}
                  value={model}
                  onChangeText={setModel}
                  placeholder={provider === 'deepseek' ? 'deepseek-chat ou deepseek-v4-flash' : provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o-mini'}
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                />
                {provider === 'deepseek' && (
                  <View style={styles.presetRow}>
                    <TouchableOpacity
                      onPress={() => setModel('deepseek-chat')}
                      style={styles.presetChip}
                    >
                      <Text style={styles.presetText}>deepseek-chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setModel('deepseek-v4-flash')}
                      style={styles.presetChip}
                    >
                      <Text style={styles.presetText}>deepseek-v4-flash</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <View style={styles.buttonRow}>
                <Button title="Salvar Configurações" onPress={handleSave} />
              </View>

              {/* Zona de Reinicialização */}
              <Card style={styles.dangerCard}>
                <Text style={styles.dangerTitle}>Caderno de Estudos</Text>
                <Text style={styles.dangerText}>
                  Deseja iniciar um novo hábito ou recomeçar a malha de calibração do zero?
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
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(36, 38, 41, 0.65)',
    justifyContent: 'flex-end',
  },
  keyboardAvoid: {
    maxHeight: '92%',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderColor: colors.surfaceBorder,
    borderTopWidth: 1.5,
    padding: 24,
    paddingBottom: 36,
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
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '700',
  },
  scroll: {
    paddingBottom: 24,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  providerBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerBtnSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  providerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  providerBtnTextSelected: {
    color: colors.background,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    padding: 13,
    color: colors.text,
    fontSize: 14,
  },
  keyHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  presetChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  presetText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  buttonRow: {
    marginVertical: 12,
  },
  dangerCard: {
    marginTop: 16,
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
  },
  dangerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  dangerText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
    marginBottom: 8,
  },
});

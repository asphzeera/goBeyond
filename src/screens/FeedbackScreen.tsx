import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { CompletionStatus, DifficultyRating } from '../types';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { RatingSelector } from '../components/RatingSelector';

interface FeedbackScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export const FeedbackScreen: React.FC<FeedbackScreenProps> = ({ onBack, onSuccess }) => {
  const { currentTask, submitFeedback, isCalibrating } = useApp();
  const [status, setStatus] = useState<CompletionStatus | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyRating | null>(null);

  const handleSubmit = async () => {
    if (!status) {
      Alert.alert('Status pendente', 'Por favor, informe se você concluiu a tarefa de hoje.');
      return;
    }
    if (!difficulty) {
      Alert.alert(
        'Dificuldade pendente',
        'Por favor, selecione a dificuldade percebida (de 1 a 5) para que a IA julgue e crie a próxima tarefa.'
      );
      return;
    }

    try {
      await submitFeedback(status, difficulty);
      onSuccess();
    } catch (err: any) {
      Alert.alert(
        'Erro na Calibração',
        err.message || 'Não foi possível calibrar a próxima tarefa.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>O Quebra Nozes</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={styles.tag}>LOOP DE CALIBRAÇÃO FECHADO</Text>
          <Text style={styles.title}>Registro Diário</Text>
          <Text style={styles.subtitle}>
            Seu registro de execução é avaliado pela IA para formular o próximo passo autêntico de aprendizado.
          </Text>
        </View>

        {/* Tarefa que está sendo avaliada */}
        <Card style={styles.taskSummaryCard}>
          <Text style={styles.taskSummaryLabel}>TAREFA DO DIA {currentTask?.dayNumber}</Text>
          <Text style={styles.taskSummaryText}>{currentTask?.instruction}</Text>
        </Card>

        {/* Pergunta 1: Conclusão */}
        <View style={styles.questionSection}>
          <Text style={styles.questionTitle}>1. Você concluiu a tarefa?</Text>
          <View style={styles.statusButtons}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setStatus('sim')}
              style={[
                styles.statusButton,
                status === 'sim' && styles.statusButtonSuccess,
              ]}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  status === 'sim' && styles.statusButtonTextActive,
                ]}
              >
                ✓ Sim
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setStatus('parcial')}
              style={[
                styles.statusButton,
                status === 'parcial' && styles.statusButtonWarning,
              ]}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  status === 'parcial' && styles.statusButtonTextActive,
                ]}
              >
                ~ Parcial
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setStatus('nao')}
              style={[
                styles.statusButton,
                status === 'nao' && styles.statusButtonDanger,
              ]}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  status === 'nao' && styles.statusButtonTextActive,
                ]}
              >
                ✕ Não
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Pergunta 2: Dificuldade */}
        <View style={styles.questionSection}>
          <Text style={styles.questionTitle}>2. Qual foi a dificuldade de executar?</Text>
          <Text style={styles.questionSubtitle}>
            Escala de 1 a 5 (onde 1 é muito fácil e 5 é exaustivo)
          </Text>
          <RatingSelector value={difficulty} onChange={setDifficulty} />
        </View>

        {/* Critérios de Calibração */}
        <View style={styles.ruleCard}>
          <Text style={styles.ruleTitle}>CRITÉRIOS DO MOTOR PEDAGÓGICO:</Text>
          <Text style={styles.ruleText}>
            • Dificuldade 4 ou 5 → A IA reduz a carga e cria um pré-requisito elementar.{'\n'}
            • Dificuldade 1 ou 2 (concluída) → A IA julga o domínio e cria o próximo salto lógico.{'\n'}
            • Dificuldade 3 → A IA propõe consolidação no mesmo patamar de fluxo.{'\n'}
            • Não concluída → Redução imediata para um micro-passo de 2 minutos para retomar o ritmo.
          </Text>
        </View>

        {/* Botão de Envio */}
        <View style={styles.footer}>
          <Button
            title={isCalibrating ? 'Julgando e criando nova tarefa...' : 'Enviar Feedback & Criar Tarefa de Amanhã'}
            onPress={handleSubmit}
            loading={isCalibrating}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.surfaceBorder,
    backgroundColor: colors.background,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  backButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  content: {
    padding: 22,
    paddingBottom: 50,
  },
  intro: {
    marginBottom: 20,
  },
  tag: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1.3,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  taskSummaryCard: {
    marginBottom: 22,
    backgroundColor: colors.surface,
  },
  taskSummaryLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1,
    marginBottom: 6,
  },
  taskSummaryText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
    lineHeight: 23,
  },
  questionSection: {
    marginBottom: 22,
  },
  questionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  questionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  statusButton: {
    flex: 1,
    height: 50,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusButtonSuccess: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  statusButtonWarning: {
    backgroundColor: colors.warning,
    borderColor: colors.warning,
  },
  statusButtonDanger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  statusButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  statusButtonTextActive: {
    color: colors.background,
  },
  ruleCard: {
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 15,
    marginBottom: 24,
  },
  ruleTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1,
    marginBottom: 6,
  },
  ruleText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    marginTop: 6,
  },
});

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

interface DashboardScreenProps {
  onOpenFeedback: () => void;
  onOpenSettings: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onOpenFeedback,
  onOpenSettings,
}) => {
  const { objective, currentTask, history } = useApp();

  return (
    <View style={styles.container}>
      <Header
        dayNumber={currentTask?.dayNumber || 1}
        onOpenSettings={onOpenSettings}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Identidade e Propósito */}
        <View style={styles.identityContainer}>
          <Text style={styles.identityBadge}>OBJETIVO & IDENTIDADE</Text>
          <Text style={styles.goalTitle}>{objective?.goal}</Text>
          <Text style={styles.reasonText}>“{objective?.identityReason}”</Text>
        </View>

        {/* Card Principal: A Tarefa do Dia */}
        <Card style={styles.taskCard}>
          <View style={styles.taskHeader}>
            <View style={styles.dot} />
            <Text style={styles.taskLabel}>A TAREFA DE HOJE</Text>
          </View>

          <Text style={styles.taskInstruction}>
            {currentTask?.instruction || 'Carregando tarefa calibrada...'}
          </Text>

          <View style={styles.taskFooter}>
            <Text style={styles.foggModelTag}>
              MODELO B=MAP · CALIBRAÇÃO DINÂMICA
            </Text>
          </View>
        </Card>

        {/* Botão de Ação: O Quebra Nozes */}
        <View style={styles.actionSection}>
          <Button
            title="Concluir & Calibrar (O Quebra Nozes)"
            onPress={onOpenFeedback}
          />
          <Text style={styles.actionHint}>
            Execute a micro-tarefa e registre a percepção de esforço para a IA criar o próximo passo.
          </Text>
        </View>

        {/* Histórico Recente de Calibrações */}
        {history.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>DIÁRIO DE EVOLUÇÃO</Text>
            {history.slice(0, 4).map((item) => {
              const statusColor =
                item.completionStatus === 'sim'
                  ? colors.success
                  : item.completionStatus === 'parcial'
                  ? colors.warning
                  : colors.danger;

              const statusText =
                item.completionStatus === 'sim'
                  ? 'Concluído'
                  : item.completionStatus === 'parcial'
                  ? 'Parcial'
                  : 'Não concluído';

              return (
                <View key={item.id} style={styles.historyItem}>
                  <View style={styles.historyItemTop}>
                    <Text style={styles.historyDay}>Dia {item.dayNumber}</Text>
                    <View style={styles.historyBadges}>
                      <Text style={[styles.statusBadge, { color: statusColor }]}>
                        {statusText}
                      </Text>
                      <Text style={styles.difficultyBadge}>
                        Dificuldade {item.difficulty}/5
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.historyTask} numberOfLines={3}>
                    {item.instruction}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 22,
    paddingBottom: 50,
  },
  identityContainer: {
    marginBottom: 20,
  },
  identityBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  goalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: colors.textSecondary,
    lineHeight: 19,
  },
  taskCard: {
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 22,
    marginBottom: 24,
    minHeight: 200,
    justifyContent: 'space-between',
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  taskLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1.3,
  },
  taskInstruction: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 32,
    letterSpacing: -0.2,
    marginVertical: 10,
  },
  taskFooter: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
    paddingTop: 12,
  },
  foggModelTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
  },
  actionSection: {
    marginBottom: 28,
  },
  actionHint: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 10,
    lineHeight: 18,
  },
  historySection: {
    borderTopWidth: 1.5,
    borderTopColor: colors.surfaceBorder,
    paddingTop: 20,
  },
  historyTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 1.4,
    marginBottom: 14,
  },
  historyItem: {
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  historyItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  historyDay: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  historyBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  difficultyBadge: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  historyTask: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },
});

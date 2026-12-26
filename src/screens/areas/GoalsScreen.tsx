import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/Button';

interface GoalsScreenProps {
  onBack: () => void;
}

export const GoalsScreen: React.FC<GoalsScreenProps> = ({ onBack }) => {
  const {
    goals,
    addGoal,
    updateGoalProgress,
    addGoalMilestone,
    toggleGoalMilestone,
    deleteGoalMilestone,
    deleteGoal,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Pessoal');
  const [deadline, setDeadline] = useState('');

  const [milestoneModalGoalId, setMilestoneModalGoalId] = useState<string | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState('');

  const handleAddGoal = () => {
    if (!title.trim()) return;
    addGoal(title, category, deadline);
    setTitle('');
    setCategory('Pessoal');
    setDeadline('');
    setModalOpen(false);
  };

  const handleAddMilestone = () => {
    if (!milestoneModalGoalId || !milestoneTitle.trim()) return;
    addGoalMilestone(milestoneModalGoalId, milestoneTitle);
    setMilestoneTitle('');
    setMilestoneModalGoalId(null);
  };

  const confirmDelete = (id: string, goalTitle: string) => {
    Alert.alert('Excluir meta', `Deseja remover "${goalTitle}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteGoal(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Metas"
        subtitle={`${goals.length} ${goals.length === 1 ? 'objetivo' : 'objetivos'}`}
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={() => setModalOpen(true)} style={styles.headerAdd}>
            <Text style={styles.headerAddText}>+ Meta</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {goals.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhuma meta definida</Text>
            <Text style={styles.emptySub}>
              Defina objetivos claros, divida em marcos e acompanhe sua evolução.
            </Text>
            <Button
              title="+ Criar Primeira Meta"
              onPress={() => setModalOpen(true)}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          goals.map((goal) => (
            <View key={goal.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.metaRow}>
                    <Text style={styles.categoryTag}>{goal.category.toUpperCase()}</Text>
                    {goal.deadline ? (
                      <Text style={styles.deadlineText}>Prazo: {goal.deadline}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                </View>
                <TouchableOpacity onPress={() => confirmDelete(goal.id, goal.title)}>
                  <Text style={styles.deleteText}>×</Text>
                </TouchableOpacity>
              </View>

              {/* Progresso */}
              <View style={styles.progressSection}>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${goal.progress}%` }]} />
                </View>
                <Text style={styles.progressLabel}>{goal.progress}%</Text>
              </View>

              {goal.milestones.length === 0 && (
                <View style={styles.manualControls}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => updateGoalProgress(goal.id, goal.progress - 10)}
                  >
                    <Text style={styles.stepBtnText}>-10%</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => updateGoalProgress(goal.id, goal.progress + 10)}
                  >
                    <Text style={styles.stepBtnText}>+10%</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Marcos / Etapas */}
              <View style={styles.milestonesBox}>
                <View style={styles.milestonesHeader}>
                  <Text style={styles.milestonesLabel}>MARCOS / ETAPAS</Text>
                  <TouchableOpacity onPress={() => setMilestoneModalGoalId(goal.id)}>
                    <Text style={styles.addLink}>+ Etapa</Text>
                  </TouchableOpacity>
                </View>

                {goal.milestones.map((ms) => (
                  <View key={ms.id} style={styles.milestoneRow}>
                    <TouchableOpacity
                      style={styles.milestoneMain}
                      onPress={() => toggleGoalMilestone(goal.id, ms.id)}
                    >
                      <View style={[styles.checkbox, ms.done && styles.checkboxDone]}>
                        {ms.done && <Text style={styles.checkmark}>✓</Text>}
                      </View>
                      <Text style={[styles.milestoneText, ms.done && styles.strike]}>
                        {ms.title}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteGoalMilestone(goal.id, ms.id)}>
                      <Text style={styles.deleteMini}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Modal: Nova Meta */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Nova Meta</Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="Qual objetivo deseja alcançar?"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Categoria (ex: Carreira, Estudos, Saúde)"
              placeholderTextColor={colors.textMuted}
              value={category}
              onChangeText={setCategory}
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Prazo (opcional, ex: Dezembro 2026)"
              placeholderTextColor={colors.textMuted}
              value={deadline}
              onChangeText={setDeadline}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Criar" onPress={handleAddGoal} style={styles.modalBtn} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Novo Marco */}
      <Modal
        visible={!!milestoneModalGoalId}
        transparent
        animationType="fade"
        onRequestClose={() => setMilestoneModalGoalId(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Nova Etapa / Marco</Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="Descrição da etapa..."
              placeholderTextColor={colors.textMuted}
              value={milestoneTitle}
              onChangeText={setMilestoneTitle}
              autoFocus
              onSubmitEditing={handleAddMilestone}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => {
                  setMilestoneTitle('');
                  setMilestoneModalGoalId(null);
                }}
                style={styles.modalBtn}
              />
              <Button title="Adicionar" onPress={handleAddMilestone} style={styles.modalBtn} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerAdd: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  headerAddText: { fontSize: 12, fontWeight: '700', color: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 6 },
  emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 19 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 16,
    padding: 16,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  categoryTag: { fontSize: 10, fontWeight: '800', color: colors.accent, letterSpacing: 1 },
  deadlineText: { fontSize: 11, color: colors.textSecondary },
  goalTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  deleteText: { fontSize: 18, color: colors.textMuted, paddingLeft: 8 },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceDark,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressLabel: { fontSize: 12, fontWeight: '800', color: colors.text, width: 38, textAlign: 'right' },
  manualControls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  stepBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  stepBtnText: { fontSize: 12, fontWeight: '700', color: colors.text },
  milestonesBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
  },
  milestonesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  milestonesLabel: { fontSize: 10, fontWeight: '800', color: colors.textMuted, letterSpacing: 1 },
  addLink: { fontSize: 12, fontWeight: '700', color: colors.accent },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  milestoneMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { fontSize: 11, fontWeight: '800', color: colors.background },
  milestoneText: { flex: 1, fontSize: 13, color: colors.text },
  strike: { textDecorationLine: 'line-through', color: colors.textMuted },
  deleteMini: { fontSize: 16, color: colors.textMuted, paddingLeft: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(36, 38, 41, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1.5,
    borderColor: colors.surfaceBorder,
    padding: 20,
    paddingBottom: 28,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  input: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: colors.text,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalBtn: { flex: 1, height: 46 },
});

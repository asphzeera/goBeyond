import React, { useMemo, useState } from 'react';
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
import { ProjectStatus } from '../../types';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/Button';

interface ProjectsScreenProps {
  onBack: () => void;
}

const STATUSES: { key: ProjectStatus; label: string }[] = [
  { key: 'ideia', label: 'Ideia' },
  { key: 'ativo', label: 'Ativo' },
  { key: 'pausado', label: 'Pausado' },
  { key: 'concluido', label: 'Concluído' },
];

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({ onBack }) => {
  const {
    projects,
    addProject,
    updateProjectStatus,
    addProjectTask,
    toggleProjectTask,
    deleteProjectTask,
    deleteProject,
  } = useApp();

  const [filter, setFilter] = useState<'todos' | ProjectStatus>('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('ativo');

  const [taskModalProjectId, setTaskModalProjectId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState('');

  const filtered = useMemo(() => {
    if (filter === 'todos') return projects;
    return projects.filter((p) => p.status === filter);
  }, [projects, filter]);

  const handleAddProject = () => {
    if (!title.trim()) return;
    addProject(title, description, status);
    setTitle('');
    setDescription('');
    setStatus('ativo');
    setModalOpen(false);
  };

  const handleAddTask = () => {
    if (!taskModalProjectId || !taskTitle.trim()) return;
    addProjectTask(taskModalProjectId, taskTitle);
    setTaskTitle('');
    setTaskModalProjectId(null);
  };

  const confirmDelete = (id: string, projTitle: string) => {
    Alert.alert('Excluir projeto', `Deseja remover "${projTitle}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteProject(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Projetos"
        subtitle={`${projects.length} ${projects.length === 1 ? 'projeto' : 'projetos'}`}
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={() => setModalOpen(true)} style={styles.headerAdd}>
            <Text style={styles.headerAddText}>+ Projeto</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        <TouchableOpacity
          onPress={() => setFilter('todos')}
          style={[styles.filterChip, filter === 'todos' && styles.filterChipActive]}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === 'todos' && styles.filterChipTextActive,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s.key}
            onPress={() => setFilter(s.key)}
            style={[styles.filterChip, filter === s.key && styles.filterChipActive]}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === s.key && styles.filterChipTextActive,
              ]}
            >
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum projeto encontrado</Text>
            <Text style={styles.emptySub}>
              Organize seus projetos pessoais, defina status e quebre em tarefas acionáveis.
            </Text>
            <Button
              title="+ Criar Projeto"
              onPress={() => setModalOpen(true)}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          filtered.map((proj) => {
            const doneCount = proj.tasks.filter((t) => t.done).length;
            const pct =
              proj.tasks.length > 0 ? Math.round((doneCount / proj.tasks.length) * 100) : 0;

            return (
              <View key={proj.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.projTitle}>{proj.title}</Text>
                    {proj.description ? (
                      <Text style={styles.projDesc}>{proj.description}</Text>
                    ) : null}
                  </View>
                  <TouchableOpacity onPress={() => confirmDelete(proj.id, proj.title)}>
                    <Text style={styles.deleteText}>×</Text>
                  </TouchableOpacity>
                </View>

                {/* Seletor rápido de status */}
                <View style={styles.statusRow}>
                  {STATUSES.map((s) => (
                    <TouchableOpacity
                      key={s.key}
                      onPress={() => updateProjectStatus(proj.id, s.key)}
                      style={[
                        styles.statusChip,
                        proj.status === s.key && styles.statusChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusChipText,
                          proj.status === s.key && styles.statusChipTextActive,
                        ]}
                      >
                        {s.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {proj.tasks.length > 0 && (
                  <View style={styles.progressRow}>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
                    </View>
                    <Text style={styles.progressText}>
                      {doneCount}/{proj.tasks.length}
                    </Text>
                  </View>
                )}

                <View style={styles.tasksBox}>
                  <View style={styles.tasksHeader}>
                    <Text style={styles.tasksLabel}>TAREFAS DO PROJETO</Text>
                    <TouchableOpacity onPress={() => setTaskModalProjectId(proj.id)}>
                      <Text style={styles.addLink}>+ Tarefa</Text>
                    </TouchableOpacity>
                  </View>

                  {proj.tasks.map((t) => (
                    <View key={t.id} style={styles.taskRow}>
                      <TouchableOpacity
                        style={styles.taskMain}
                        onPress={() => toggleProjectTask(proj.id, t.id)}
                      >
                        <View style={[styles.checkbox, t.done && styles.checkboxDone]}>
                          {t.done && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <Text style={[styles.taskText, t.done && styles.strike]}>{t.title}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteProjectTask(proj.id, t.id)}>
                        <Text style={styles.deleteMini}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Modal: Novo Projeto */}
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
            <Text style={styles.modalTitle}>Novo Projeto</Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="Nome do projeto"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10, minHeight: 74, textAlignVertical: 'top' }]}
              placeholder="Descrição ou objetivo do projeto (opcional)"
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Criar" onPress={handleAddProject} style={styles.modalBtn} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Nova Tarefa de Projeto */}
      <Modal
        visible={!!taskModalProjectId}
        transparent
        animationType="fade"
        onRequestClose={() => setTaskModalProjectId(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Nova Tarefa no Projeto</Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="O que precisa ser feito?"
              placeholderTextColor={colors.textMuted}
              value={taskTitle}
              onChangeText={setTaskTitle}
              autoFocus
              onSubmitEditing={handleAddTask}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => {
                  setTaskTitle('');
                  setTaskModalProjectId(null);
                }}
                style={styles.modalBtn}
              />
              <Button title="Adicionar" onPress={handleAddTask} style={styles.modalBtn} />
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
  filterScroll: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    alignItems: 'center',
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterChipText: { fontSize: 12, fontWeight: '700', color: colors.text },
  filterChipTextActive: { color: colors.background },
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
  projTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  projDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 4, lineHeight: 18 },
  deleteText: { fontSize: 18, color: colors.textMuted, paddingLeft: 8 },
  statusRow: { flexDirection: 'row', gap: 6, marginTop: 12, flexWrap: 'wrap' },
  statusChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 7,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  statusChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  statusChipText: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
  statusChipTextActive: { color: '#FFFFFF' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  progressBarBg: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.surfaceDark,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 4 },
  progressText: { fontSize: 11, fontWeight: '800', color: colors.textSecondary },
  tasksBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
  },
  tasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tasksLabel: { fontSize: 10, fontWeight: '800', color: colors.textMuted, letterSpacing: 1 },
  addLink: { fontSize: 12, fontWeight: '700', color: colors.accent },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  taskMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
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
  taskText: { flex: 1, fontSize: 13, color: colors.text },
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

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
import { LearningType } from '../../types';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/Button';

interface LearningScreenProps {
  onBack: () => void;
}

export const LearningScreen: React.FC<LearningScreenProps> = ({ onBack }) => {
  const { learningItems, addLearningItem, updateLearningProgress, deleteLearningItem } = useApp();
  const [filter, setFilter] = useState<'todos' | LearningType>('todos');

  const [modalOpen, setModalOpen] = useState(false);
  const [type, setType] = useState<LearningType>('livro');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalUnits, setTotalUnits] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    if (filter === 'todos') return learningItems;
    return learningItems.filter((item) => item.type === filter);
  }, [learningItems, filter]);

  const handleAdd = () => {
    if (!title.trim()) return;
    const total = parseInt(totalUnits, 10) || (type === 'livro' ? 200 : 20);
    addLearningItem({
      type,
      title,
      authorOrSource: author,
      totalUnits: total,
      notes,
    });
    setTitle('');
    setAuthor('');
    setTotalUnits('');
    setNotes('');
    setModalOpen(false);
  };

  const confirmDelete = (id: string, itemTitle: string) => {
    Alert.alert('Remover item', `Deseja remover "${itemTitle}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => deleteLearningItem(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Cursos / Leitura"
        subtitle={`${learningItems.length} registros`}
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={() => setModalOpen(true)} style={styles.headerAdd}>
            <Text style={styles.headerAddText}>+ Novo</Text>
          </TouchableOpacity>
        }
      />

      {/* Filtros */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'todos', label: 'Todos' },
            { key: 'livro', label: 'Livros' },
            { key: 'curso', label: 'Cursos' },
          ] as const
        ).map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === f.key && styles.filterChipTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Estante vazia</Text>
            <Text style={styles.emptySub}>
              Adicione livros e cursos para acompanhar páginas lidas, aulas concluídas e notas.
            </Text>
            <Button
              title="+ Adicionar Livro ou Curso"
              onPress={() => setModalOpen(true)}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          filtered.map((item) => {
            const pct = Math.min(100, Math.round((item.currentUnit / item.totalUnits) * 100));
            const status =
              item.currentUnit === 0
                ? 'Na fila'
                : item.currentUnit >= item.totalUnits
                ? 'Concluído'
                : 'Em andamento';

            const statusColor =
              status === 'Concluído'
                ? colors.success
                : status === 'Em andamento'
                ? colors.accent
                : colors.textMuted;

            const stepBig = item.type === 'livro' ? 10 : 5;

            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.badgeRow}>
                      <Text style={styles.typeTag}>
                        {item.type === 'livro' ? 'LIVRO' : 'CURSO'}
                      </Text>
                      <Text style={[styles.statusTag, { color: statusColor }]}>{status}</Text>
                    </View>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    {item.authorOrSource ? (
                      <Text style={styles.authorText}>{item.authorOrSource}</Text>
                    ) : null}
                  </View>
                  <TouchableOpacity onPress={() => confirmDelete(item.id, item.title)}>
                    <Text style={styles.deleteText}>×</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.progressSection}>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.progressText}>
                    {item.currentUnit}/{item.totalUnits} {item.unitLabel} ({pct}%)
                  </Text>
                </View>

                <View style={styles.controlsRow}>
                  <TouchableOpacity
                    style={styles.ctrlBtn}
                    onPress={() => updateLearningProgress(item.id, item.currentUnit - 1)}
                  >
                    <Text style={styles.ctrlBtnText}>-1</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.ctrlBtn}
                    onPress={() => updateLearningProgress(item.id, item.currentUnit + 1)}
                  >
                    <Text style={styles.ctrlBtnText}>+1</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.ctrlBtn}
                    onPress={() => updateLearningProgress(item.id, item.currentUnit + stepBig)}
                  >
                    <Text style={styles.ctrlBtnText}>+{stepBig}</Text>
                  </TouchableOpacity>
                </View>

                {item.notes ? <Text style={styles.notesText}>{item.notes}</Text> : null}
              </View>
            );
          })
        )}
      </ScrollView>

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
            <Text style={styles.modalTitle}>Adicionar Leitura ou Curso</Text>

            <View style={styles.typeRow}>
              <TouchableOpacity
                onPress={() => setType('livro')}
                style={[styles.typeBtn, type === 'livro' && styles.typeBtnActive]}
              >
                <Text style={[styles.typeBtnText, type === 'livro' && styles.typeBtnTextActive]}>
                  Livro
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setType('curso')}
                style={[styles.typeBtn, type === 'curso' && styles.typeBtnActive]}
              >
                <Text style={[styles.typeBtnText, type === 'curso' && styles.typeBtnTextActive]}>
                  Curso
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder={type === 'livro' ? 'Título do livro' : 'Nome do curso'}
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder={type === 'livro' ? 'Autor (opcional)' : 'Plataforma / Professor (opcional)'}
              placeholderTextColor={colors.textMuted}
              value={author}
              onChangeText={setAuthor}
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder={type === 'livro' ? 'Total de páginas (ex: 320)' : 'Total de aulas (ex: 24)'}
              placeholderTextColor={colors.textMuted}
              value={totalUnits}
              onChangeText={setTotalUnits}
              keyboardType="numeric"
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Nota curta (opcional)"
              placeholderTextColor={colors.textMuted}
              value={notes}
              onChangeText={setNotes}
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Adicionar" onPress={handleAdd} style={styles.modalBtn} />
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
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterChipText: { fontSize: 12, fontWeight: '700', color: colors.text },
  filterChipTextActive: { color: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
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
    padding: 15,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  badgeRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  typeTag: { fontSize: 10, fontWeight: '800', color: colors.textMuted, letterSpacing: 1 },
  statusTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  itemTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  authorText: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  deleteText: { fontSize: 18, color: colors.textMuted, paddingLeft: 8 },
  progressSection: { marginTop: 12 },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceDark,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 4 },
  progressText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary, marginTop: 6 },
  controlsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  ctrlBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  ctrlBtnText: { fontSize: 12, fontWeight: '800', color: colors.text },
  notesText: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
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
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 14 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  typeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  typeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeBtnText: { fontSize: 13, fontWeight: '700', color: colors.text },
  typeBtnTextActive: { color: colors.background },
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

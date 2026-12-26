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

interface CustomAreaScreenProps {
  areaId: string;
  onBack: () => void;
}

export const CustomAreaScreen: React.FC<CustomAreaScreenProps> = ({ areaId, onBack }) => {
  const {
    customAreas,
    deleteCustomArea,
    addCustomAreaItem,
    toggleCustomAreaItem,
    deleteCustomAreaItem,
    saveCustomAreaNote,
    deleteCustomAreaNote,
  } = useApp();

  const area = customAreas.find((a) => a.id === areaId);
  const [tab, setTab] = useState<'itens' | 'notas'>('itens');

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [itemTitle, setItemTitle] = useState('');

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | undefined>(undefined);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  if (!area) {
    return (
      <View style={styles.container}>
        <PageHeader title="Área" onBack={onBack} backLabel="← Áreas" />
        <View style={styles.notFound}>
          <Text style={styles.emptyTitle}>Área não encontrada.</Text>
        </View>
      </View>
    );
  }

  const handleAddItem = () => {
    if (!itemTitle.trim()) return;
    addCustomAreaItem(area.id, itemTitle);
    setItemTitle('');
    setItemModalOpen(false);
  };

  const openNoteModal = (note?: { id: string; title: string; content: string }) => {
    setEditingNoteId(note?.id);
    setNoteTitle(note?.title || '');
    setNoteContent(note?.content || '');
    setNoteModalOpen(true);
  };

  const handleSaveNote = () => {
    if (!noteTitle.trim() && !noteContent.trim()) {
      setNoteModalOpen(false);
      return;
    }
    saveCustomAreaNote(area.id, noteTitle, noteContent, editingNoteId);
    setNoteTitle('');
    setNoteContent('');
    setEditingNoteId(undefined);
    setNoteModalOpen(false);
  };

  const confirmDeleteArea = () => {
    Alert.alert('Excluir Área', `Remover "${area.name}" e todos os seus dados?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          deleteCustomArea(area.id);
          onBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title={`${area.symbol} ${area.name}`}
        subtitle={area.description}
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={confirmDeleteArea} style={styles.deleteHeaderBtn}>
            <Text style={styles.deleteHeaderText}>Excluir</Text>
          </TouchableOpacity>
        }
      />

      {/* Abas */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'itens' && styles.tabBtnActive]}
          onPress={() => setTab('itens')}
        >
          <Text style={[styles.tabText, tab === 'itens' && styles.tabTextActive]}>
            Checklist ({area.items.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'notas' && styles.tabBtnActive]}
          onPress={() => setTab('notas')}
        >
          <Text style={[styles.tabText, tab === 'notas' && styles.tabTextActive]}>
            Notas ({area.notes.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {tab === 'itens' ? (
          <>
            {area.items.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Lista vazia</Text>
                <Text style={styles.emptySub}>
                  Adicione itens, tarefas ou referências para esta área.
                </Text>
              </View>
            ) : (
              area.items.map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <TouchableOpacity
                    style={styles.itemMain}
                    onPress={() => toggleCustomAreaItem(area.id, item.id)}
                  >
                    <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
                      {item.done && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                    <Text style={[styles.itemText, item.done && styles.strike]}>{item.title}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteCustomAreaItem(area.id, item.id)}>
                    <Text style={styles.deleteMini}>×</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </>
        ) : (
          <>
            {area.notes.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Nenhuma nota ainda</Text>
                <Text style={styles.emptySub}>
                  Use este caderno para anotações livres relacionadas a {area.name}.
                </Text>
              </View>
            ) : (
              area.notes.map((note) => (
                <TouchableOpacity
                  key={note.id}
                  style={styles.noteCard}
                  activeOpacity={0.75}
                  onPress={() => openNoteModal(note)}
                >
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteTitle}>{note.title}</Text>
                    <TouchableOpacity onPress={() => deleteCustomAreaNote(area.id, note.id)}>
                      <Text style={styles.deleteMini}>×</Text>
                    </TouchableOpacity>
                  </View>
                  {note.content ? (
                    <Text style={styles.noteBody} numberOfLines={4}>
                      {note.content}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={tab === 'itens' ? '+ Adicionar Item' : '+ Nova Nota'}
          onPress={() => (tab === 'itens' ? setItemModalOpen(true) : openNoteModal())}
        />
      </View>

      {/* Modal: Novo Item */}
      <Modal
        visible={itemModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setItemModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Novo Item em {area.name}</Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="Digite o item..."
              placeholderTextColor={colors.textMuted}
              value={itemTitle}
              onChangeText={setItemTitle}
              autoFocus
              onSubmitEditing={handleAddItem}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setItemModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Adicionar" onPress={handleAddItem} style={styles.modalBtn} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Nota */}
      <Modal
        visible={noteModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNoteModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>
              {editingNoteId ? 'Editar Nota' : `Nova Nota em ${area.name}`}
            </Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="Título"
              placeholderTextColor={colors.textMuted}
              value={noteTitle}
              onChangeText={setNoteTitle}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10, minHeight: 110, textAlignVertical: 'top' }]}
              placeholder="Conteúdo da anotação..."
              placeholderTextColor={colors.textMuted}
              value={noteContent}
              onChangeText={setNoteContent}
              multiline
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setNoteModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Salvar" onPress={handleSaveNote} style={styles.modalBtn} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  deleteHeaderBtn: { paddingVertical: 6, paddingLeft: 10 },
  deleteHeaderText: { fontSize: 13, fontWeight: '700', color: colors.danger },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.text },
  tabTextActive: { color: colors.background },
  content: { padding: 16, gap: 10, paddingBottom: 30 },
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
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 12,
    padding: 13,
  },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { fontSize: 11, fontWeight: '800', color: colors.background },
  itemText: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  strike: { textDecorationLine: 'line-through', color: colors.textMuted },
  deleteMini: { fontSize: 18, color: colors.textMuted, paddingLeft: 8 },
  noteCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 14,
    padding: 15,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  noteTitle: { fontSize: 15, fontWeight: '800', color: colors.text, flex: 1 },
  noteBody: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1.5,
    borderTopColor: colors.surfaceBorder,
    backgroundColor: colors.background,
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

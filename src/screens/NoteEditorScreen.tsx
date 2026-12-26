import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { DateKey } from '../types';
import { formatDateLong } from '../utils/date';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';

interface NoteEditorScreenProps {
  date: DateKey;
  noteId?: string;
  onBack: () => void;
}

export const NoteEditorScreen: React.FC<NoteEditorScreenProps> = ({
  date,
  noteId,
  onBack,
}) => {
  const { notes, saveNote, deleteNote } = useApp();
  const existing = noteId ? notes.find((n) => n.id === noteId) : undefined;

  const [title, setTitle] = useState(existing?.title || '');
  const [content, setContent] = useState(existing?.content || '');

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      onBack();
      return;
    }
    saveNote({
      id: existing?.id,
      date: existing?.date || date,
      title,
      content,
    });
    onBack();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Excluir nota', 'Deseja excluir esta nota permanentemente?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          deleteNote(existing.id);
          onBack();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <PageHeader
        title={existing ? 'Editar Nota' : 'Nova Nota'}
        subtitle={formatDateLong(existing?.date || date)}
        onBack={handleSave}
        backLabel="← Salvar"
        rightAction={
          existing ? (
            <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
              <Text style={styles.deleteText}>Excluir</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
        <TextInput
          style={styles.titleInput}
          placeholder="Título da nota..."
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
        />

        <View style={styles.divider} />

        <TextInput
          style={styles.bodyInput}
          placeholder="Escreva suas ideias, anotações de estudo ou reflexões do dia..."
          placeholderTextColor={colors.textMuted}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Salvar Nota" onPress={handleSave} />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  deleteBtn: {
    paddingVertical: 6,
    paddingLeft: 10,
  },
  deleteText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.danger,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 120,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    paddingVertical: 6,
  },
  divider: {
    height: 1.5,
    backgroundColor: colors.surfaceBorder,
    marginVertical: 12,
  },
  bodyInput: {
    flex: 1,
    minHeight: 280,
    fontSize: 16,
    lineHeight: 25,
    color: colors.text,
  },
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1.5,
    borderTopColor: colors.surfaceBorder,
    backgroundColor: colors.background,
  },
});

import React, { useEffect, useMemo, useState } from 'react';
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
} from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { DateKey } from '../types';
import { formatDateLong, getTodayKey } from '../utils/date';
import { CalendarWidget } from '../components/CalendarWidget';
import { Button } from '../components/Button';

interface HomeScreenProps {
  selectedDate: DateKey;
  onSelectDate: (date: DateKey) => void;
  onOpenNote: (date: DateKey, noteId?: string) => void;
  onOpenAreas: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  selectedDate,
  onSelectDate,
  onOpenNote,
  onOpenAreas,
}) => {
  const {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    notes,
    reminders,
    addReminder,
    toggleReminder,
    deleteReminder,
  } = useApp();

  const [clock, setClock] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });

  // Modais rápidos para adicionar tarefa ou lembrete sem sobreposição de teclado
  const [todoModalOpen, setTodoModalOpen] = useState(false);
  const [todoDraft, setTodoDraft] = useState('');

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderTime, setReminderTime] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setClock(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const todayKey = getTodayKey();
  const isToday = selectedDate === todayKey;

  const dayTodos = useMemo(
    () => todos.filter((t) => t.date === selectedDate),
    [todos, selectedDate]
  );

  const dayNotes = useMemo(
    () => notes.filter((n) => n.date === selectedDate),
    [notes, selectedDate]
  );

  const dayReminders = useMemo(
    () => reminders.filter((r) => r.date === selectedDate),
    [reminders, selectedDate]
  );

  const markedDates = useMemo(() => {
    const set = new Set<DateKey>();
    todos.forEach((t) => set.add(t.date));
    notes.forEach((n) => set.add(n.date));
    reminders.forEach((r) => set.add(r.date));
    return set;
  }, [todos, notes, reminders]);

  const completedTodos = dayTodos.filter((t) => t.completed).length;

  const handleSaveTodo = () => {
    if (!todoDraft.trim()) return;
    addTodo(selectedDate, todoDraft);
    setTodoDraft('');
    setTodoModalOpen(false);
  };

  const handleSaveReminder = () => {
    if (!reminderTitle.trim()) return;
    addReminder(selectedDate, reminderTitle, reminderTime);
    setReminderTitle('');
    setReminderTime('');
    setReminderModalOpen(false);
  };

  return (
    <View style={styles.container}>
      {/* Barra superior discreta de Launcher */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.brand}>goBeyond</Text>
          <Text style={styles.dateSubtitle}>
            {isToday ? 'HOJE · ' : ''}
            {formatDateLong(selectedDate).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.clock}>{clock}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Parte Superior: Calendário */}
        <CalendarWidget
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          markedDates={markedDates}
        />

        {/* 2. Miolo em duas colunas: Esquerda (Notas + Lembretes) | Direita (To-Do do dia) */}
        <View style={styles.columns}>
          {/* COLUNA ESQUERDA */}
          <View style={styles.leftColumn}>
            {/* Notas do dia */}
            <View style={[styles.panel, styles.notesPanel]}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>NOTAS</Text>
                <TouchableOpacity
                  onPress={() => onOpenNote(selectedDate)}
                  style={styles.addChip}
                  activeOpacity={0.7}
                >
                  <Text style={styles.addChipText}>+</Text>
                </TouchableOpacity>
              </View>

              {dayNotes.length === 0 ? (
                <TouchableOpacity
                  style={styles.emptyBox}
                  onPress={() => onOpenNote(selectedDate)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emptyText}>Criar nota do dia</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.listStack}>
                  {dayNotes.map((note) => (
                    <TouchableOpacity
                      key={note.id}
                      style={styles.noteItem}
                      onPress={() => onOpenNote(selectedDate, note.id)}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.noteTitle} numberOfLines={1}>
                        {note.title}
                      </Text>
                      {note.content ? (
                        <Text style={styles.notePreview} numberOfLines={2}>
                          {note.content}
                        </Text>
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Lembretes (abaixo de Notas) */}
            <View style={[styles.panel, styles.remindersPanel]}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>LEMBRETES</Text>
                <TouchableOpacity
                  onPress={() => setReminderModalOpen(true)}
                  style={styles.addChip}
                  activeOpacity={0.7}
                >
                  <Text style={styles.addChipText}>+</Text>
                </TouchableOpacity>
              </View>

              {dayReminders.length === 0 ? (
                <TouchableOpacity
                  style={styles.emptyBox}
                  onPress={() => setReminderModalOpen(true)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emptyText}>Novo lembrete</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.listStack}>
                  {dayReminders.map((rem) => (
                    <View key={rem.id} style={styles.reminderRow}>
                      <TouchableOpacity
                        style={styles.reminderMain}
                        onPress={() => toggleReminder(rem.id)}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.miniCircle,
                            rem.completed && styles.miniCircleDone,
                          ]}
                        />
                        <View style={styles.reminderTextWrap}>
                          {rem.time ? (
                            <Text style={styles.reminderTime}>{rem.time}</Text>
                          ) : null}
                          <Text
                            style={[
                              styles.reminderTitle,
                              rem.completed && styles.strikeText,
                            ]}
                            numberOfLines={2}
                          >
                            {rem.title}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => deleteReminder(rem.id)}
                        style={styles.deleteBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Text style={styles.deleteText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* COLUNA DIREITA: TO-DO LIST DO DIA */}
          <View style={styles.rightColumn}>
            <View style={[styles.panel, styles.todoPanel]}>
              <View style={styles.panelHeader}>
                <View style={styles.panelTitleRow}>
                  <Text style={styles.panelTitle}>TO-DO</Text>
                  {dayTodos.length > 0 && (
                    <Text style={styles.counterBadge}>
                      {completedTodos}/{dayTodos.length}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => setTodoModalOpen(true)}
                  style={styles.addChip}
                  activeOpacity={0.7}
                >
                  <Text style={styles.addChipText}>+</Text>
                </TouchableOpacity>
              </View>

              {dayTodos.length === 0 ? (
                <TouchableOpacity
                  style={styles.emptyBox}
                  onPress={() => setTodoModalOpen(true)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emptyText}>Adicionar tarefa de hoje</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.listStack}>
                  {dayTodos.map((todo) => (
                    <View key={todo.id} style={styles.todoRow}>
                      <TouchableOpacity
                        style={styles.todoMain}
                        onPress={() => toggleTodo(todo.id)}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            todo.completed && styles.checkboxChecked,
                          ]}
                        >
                          {todo.completed && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <Text
                          style={[
                            styles.todoText,
                            todo.completed && styles.strikeText,
                          ]}
                        >
                          {todo.title}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => deleteTodo(todo.id)}
                        style={styles.deleteBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Text style={styles.deleteText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 3. Abaixo de tudo: Botão Áreas */}
      <View style={styles.bottomDock}>
        <Button title="⊞   Áreas" onPress={onOpenAreas} style={styles.areasButton} />
      </View>

      {/* Modal: Nova Tarefa */}
      <Modal
        visible={todoModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTodoModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Nova tarefa</Text>
            <Text style={styles.modalSub}>{formatDateLong(selectedDate)}</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="O que precisa ser feito?"
              placeholderTextColor={colors.textMuted}
              value={todoDraft}
              onChangeText={setTodoDraft}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSaveTodo}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => {
                  setTodoDraft('');
                  setTodoModalOpen(false);
                }}
                style={styles.modalActionBtn}
              />
              <Button
                title="Adicionar"
                onPress={handleSaveTodo}
                style={styles.modalActionBtn}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Novo Lembrete */}
      <Modal
        visible={reminderModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReminderModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Novo lembrete</Text>
            <Text style={styles.modalSub}>{formatDateLong(selectedDate)}</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Do que deseja lembrar?"
              placeholderTextColor={colors.textMuted}
              value={reminderTitle}
              onChangeText={setReminderTitle}
              autoFocus
            />
            <TextInput
              style={[styles.modalInput, { marginTop: 10 }]}
              placeholder="Horário (opcional, ex: 14:30)"
              placeholderTextColor={colors.textMuted}
              value={reminderTime}
              onChangeText={setReminderTime}
              returnKeyType="done"
              onSubmitEditing={handleSaveReminder}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => {
                  setReminderTitle('');
                  setReminderTime('');
                  setReminderModalOpen(false);
                }}
                style={styles.modalActionBtn}
              />
              <Button
                title="Salvar"
                onPress={handleSaveReminder}
                style={styles.modalActionBtn}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
  },
  brand: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  dateSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 1,
    marginTop: 2,
  },
  clock: {
    fontSize: 24,
    fontWeight: '300',
    color: colors.text,
    letterSpacing: -0.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 18,
    gap: 12,
  },
  columns: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'stretch',
  },
  leftColumn: {
    flex: 1,
    gap: 10,
  },
  rightColumn: {
    flex: 1,
  },
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 12,
  },
  notesPanel: {
    minHeight: 155,
  },
  remindersPanel: {
    minHeight: 135,
  },
  todoPanel: {
    flex: 1,
    minHeight: 300,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  panelTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  panelTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 1.1,
  },
  counterBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,
  },
  addChip: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addChipText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 17,
  },
  emptyBox: {
    paddingVertical: 18,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.surfaceBorder,
  },
  emptyText: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  listStack: {
    gap: 8,
  },
  noteItem: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    padding: 9,
  },
  noteTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  notePreview: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
    paddingVertical: 3,
  },
  reminderMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  miniCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.accent,
    marginTop: 4,
  },
  miniCircleDone: {
    backgroundColor: colors.accent,
  },
  reminderTextWrap: {
    flex: 1,
  },
  reminderTime: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    marginBottom: 1,
  },
  reminderTitle: {
    fontSize: 12,
    color: colors.text,
    lineHeight: 16,
  },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
    paddingVertical: 4,
  },
  todoMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
    backgroundColor: colors.surfaceLight,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.background,
    lineHeight: 13,
  },
  todoText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
  strikeText: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  deleteBtn: {
    paddingHorizontal: 2,
  },
  deleteText: {
    fontSize: 16,
    color: colors.textMuted,
    lineHeight: 18,
  },
  bottomDock: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopWidth: 1.5,
    borderTopColor: colors.surfaceBorder,
    backgroundColor: colors.background,
  },
  areasButton: {
    height: 50,
    borderRadius: 14,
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  modalSub: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: colors.text,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  modalActionBtn: {
    flex: 1,
    height: 46,
  },
});

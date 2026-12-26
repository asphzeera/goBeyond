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
import {
  calculateStreak,
  getLastNDays,
  getTodayKey,
  parseDateKey,
  WEEKDAY_SHORT,
} from '../../utils/date';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/Button';

interface HabitsScreenProps {
  onBack: () => void;
}

export const HabitsScreen: React.FC<HabitsScreenProps> = ({ onBack }) => {
  const { habits, addHabit, toggleHabitDate, deleteHabit } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('Todos os dias');

  const today = getTodayKey();
  const last7Days = useMemo(() => getLastNDays(7), []);

  const doneTodayCount = habits.filter((h) => h.completedDates.includes(today)).length;

  const handleAdd = () => {
    if (!name.trim()) return;
    addHabit(name, frequency);
    setName('');
    setFrequency('Todos os dias');
    setModalOpen(false);
  };

  const confirmDelete = (id: string, habitName: string) => {
    Alert.alert('Excluir hábito', `Remover "${habitName}" da sua rotina?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteHabit(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Rotina / Hábitos"
        subtitle={`${doneTodayCount}/${habits.length} hoje`}
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={() => setModalOpen(true)} style={styles.headerAdd}>
            <Text style={styles.headerAddText}>+ Hábito</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {habits.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum hábito cadastrado</Text>
            <Text style={styles.emptySub}>
              Crie sua rotina diária e acompanhe sua consistência dia após dia.
            </Text>
            <Button
              title="+ Criar Primeiro Hábito"
              onPress={() => setModalOpen(true)}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          habits.map((habit) => {
            const doneToday = habit.completedDates.includes(today);
            const streak = calculateStreak(habit.completedDates);

            return (
              <View key={habit.id} style={styles.habitCard}>
                <View style={styles.habitTop}>
                  <TouchableOpacity
                    style={styles.habitInfo}
                    onPress={() => toggleHabitDate(habit.id, today)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.todayCheck, doneToday && styles.todayCheckDone]}>
                      {doneToday && <Text style={styles.checkIcon}>✓</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.habitName}>{habit.name}</Text>
                      <Text style={styles.habitMeta}>
                        {habit.frequencyLabel} · {streak} {streak === 1 ? 'dia seguido' : 'dias seguidos'}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => confirmDelete(habit.id, habit.name)}>
                    <Text style={styles.deleteText}>×</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.weekRow}>
                  {last7Days.map((dKey) => {
                    const d = parseDateKey(dKey);
                    const done = habit.completedDates.includes(dKey);
                    const isToday = dKey === today;
                    return (
                      <TouchableOpacity
                        key={dKey}
                        style={styles.dayCol}
                        onPress={() => toggleHabitDate(habit.id, dKey)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.dayLetter, isToday && styles.dayLetterToday]}>
                          {WEEKDAY_SHORT[d.getDay()]}
                        </Text>
                        <View
                          style={[
                            styles.daySquare,
                            isToday && styles.daySquareToday,
                            done && styles.daySquareDone,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayNum,
                              done && styles.dayNumDone,
                            ]}
                          >
                            {d.getDate()}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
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
            <Text style={styles.modalTitle}>Novo Hábito</Text>
            <TextInput
              style={[styles.input, { marginTop: 14 }]}
              placeholder="Ex: Ler 20 minutos, Treinar, Meditar..."
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Frequência (ex: Todos os dias, Seg/Qua/Sex)"
              placeholderTextColor={colors.textMuted}
              value={frequency}
              onChangeText={setFrequency}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Criar" onPress={handleAdd} style={styles.modalBtn} />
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
  habitCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 16,
    padding: 15,
  },
  habitTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  habitInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  todayCheck: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayCheckDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkIcon: { fontSize: 14, fontWeight: '800', color: colors.background },
  habitName: { fontSize: 16, fontWeight: '800', color: colors.text },
  habitMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  deleteText: { fontSize: 18, color: colors.textMuted, paddingLeft: 8 },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
  },
  dayCol: { alignItems: 'center', gap: 4 },
  dayLetter: { fontSize: 10, fontWeight: '700', color: colors.textMuted },
  dayLetterToday: { color: colors.accent },
  daySquare: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  daySquareToday: { borderColor: colors.accent, borderWidth: 1.5 },
  daySquareDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayNum: { fontSize: 12, fontWeight: '700', color: colors.text },
  dayNumDone: { color: colors.background },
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

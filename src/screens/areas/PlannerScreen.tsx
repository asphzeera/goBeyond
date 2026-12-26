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
} from 'react-native';
import { colors } from '../../theme/colors';
import { useApp } from '../../context/AppContext';
import { DateKey, PlannerPeriod } from '../../types';
import {
  addDays,
  formatDateLong,
  getTodayKey,
  getWeekDates,
  parseDateKey,
  WEEKDAY_NAMES,
} from '../../utils/date';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/Button';

interface PlannerScreenProps {
  onBack: () => void;
}

const PERIODS: { key: PlannerPeriod; label: string }[] = [
  { key: 'manha', label: 'MANHÃ' },
  { key: 'tarde', label: 'TARDE' },
  { key: 'noite', label: 'NOITE' },
];

export const PlannerScreen: React.FC<PlannerScreenProps> = ({ onBack }) => {
  const { plannerBlocks, addPlannerBlock, togglePlannerBlock, deletePlannerBlock } = useApp();
  const [selectedDate, setSelectedDate] = useState<DateKey>(getTodayKey());
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [period, setPeriod] = useState<PlannerPeriod>('manha');

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  const dayBlocks = useMemo(
    () => plannerBlocks.filter((b) => b.date === selectedDate),
    [plannerBlocks, selectedDate]
  );

  const handleAdd = () => {
    if (!title.trim()) return;
    addPlannerBlock(selectedDate, title, time, period);
    setTitle('');
    setModalOpen(false);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Planner"
        subtitle={formatDateLong(selectedDate)}
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={() => setModalOpen(true)} style={styles.headerAdd}>
            <Text style={styles.headerAddText}>+ Bloco</Text>
          </TouchableOpacity>
        }
      />

      {/* Navegador de semana */}
      <View style={styles.weekBar}>
        <TouchableOpacity
          onPress={() => setSelectedDate((d) => addDays(d, -7))}
          style={styles.weekNav}
        >
          <Text style={styles.weekNavText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.weekStrip}>
          {weekDates.map((dKey) => {
            const d = parseDateKey(dKey);
            const active = dKey === selectedDate;
            const hasBlocks = plannerBlocks.some((b) => b.date === dKey);
            return (
              <TouchableOpacity
                key={dKey}
                onPress={() => setSelectedDate(dKey)}
                style={[styles.dayItem, active && styles.dayItemActive]}
                activeOpacity={0.75}
              >
                <Text style={[styles.dayLabel, active && styles.dayLabelActive]}>
                  {WEEKDAY_NAMES[d.getDay()]}
                </Text>
                <Text style={[styles.dayNumber, active && styles.dayNumberActive]}>
                  {d.getDate()}
                </Text>
                <View
                  style={[
                    styles.dot,
                    hasBlocks
                      ? active
                        ? styles.dotActive
                        : styles.dotVisible
                      : styles.dotHidden,
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={() => setSelectedDate((d) => addDays(d, 7))}
          style={styles.weekNav}
        >
          <Text style={styles.weekNavText}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {PERIODS.map((p) => {
          const items = dayBlocks.filter((b) => b.period === p.key);
          return (
            <View key={p.key} style={styles.periodCard}>
              <View style={styles.periodHeader}>
                <Text style={styles.periodTitle}>{p.label}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setPeriod(p.key);
                    setTime(p.key === 'manha' ? '08:00' : p.key === 'tarde' ? '14:00' : '19:30');
                    setModalOpen(true);
                  }}
                >
                  <Text style={styles.periodAdd}>+ Adicionar</Text>
                </TouchableOpacity>
              </View>

              {items.length === 0 ? (
                <Text style={styles.emptyText}>Nenhum bloco planejado.</Text>
              ) : (
                items.map((item) => (
                  <View key={item.id} style={styles.blockRow}>
                    <TouchableOpacity
                      style={styles.blockMain}
                      onPress={() => togglePlannerBlock(item.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.blockTime}>{item.time}</Text>
                      <Text
                        style={[
                          styles.blockTitle,
                          item.completed && styles.blockDone,
                        ]}
                      >
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deletePlannerBlock(item.id)}>
                      <Text style={styles.deleteText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          );
        })}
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
            <Text style={styles.modalTitle}>Novo Bloco no Planner</Text>
            <Text style={styles.modalSub}>{formatDateLong(selectedDate)}</Text>

            <View style={styles.periodSelector}>
              {PERIODS.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => setPeriod(p.key)}
                  style={[
                    styles.periodChip,
                    period === p.key && styles.periodChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.periodChipText,
                      period === p.key && styles.periodChipTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Atividade / Bloco de tempo"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Horário (ex: 09:00)"
              placeholderTextColor={colors.textMuted}
              value={time}
              onChangeText={setTime}
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalOpen(false)}
                style={styles.modalBtn}
              />
              <Button title="Salvar" onPress={handleAdd} style={styles.modalBtn} />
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
  weekBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  weekNav: { paddingHorizontal: 8, paddingVertical: 6 },
  weekNavText: { fontSize: 20, fontWeight: '700', color: colors.text },
  weekStrip: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  dayItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 10,
  },
  dayItemActive: { backgroundColor: colors.primary },
  dayLabel: { fontSize: 10, fontWeight: '700', color: colors.textMuted },
  dayLabelActive: { color: colors.surfaceBorder },
  dayNumber: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 2 },
  dayNumberActive: { color: colors.background },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 3 },
  dotVisible: { backgroundColor: colors.accent },
  dotActive: { backgroundColor: colors.background },
  dotHidden: { backgroundColor: 'transparent' },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  periodCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 14,
    padding: 15,
  },
  periodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  periodTitle: { fontSize: 11, fontWeight: '800', color: colors.accent, letterSpacing: 1.1 },
  periodAdd: { fontSize: 12, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  blockMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  blockTime: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent,
    width: 48,
  },
  blockTitle: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  blockDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  deleteText: { fontSize: 18, color: colors.textMuted, paddingHorizontal: 6 },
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
  modalSub: { fontSize: 12, color: colors.accent, marginTop: 2, marginBottom: 14 },
  periodSelector: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  periodChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  periodChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  periodChipText: { fontSize: 11, fontWeight: '800', color: colors.text },
  periodChipTextActive: { color: colors.background },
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

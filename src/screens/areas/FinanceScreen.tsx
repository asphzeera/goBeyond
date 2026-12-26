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
import { TransactionType } from '../../types';
import { formatDateShort, getTodayKey } from '../../utils/date';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/Button';

interface FinanceScreenProps {
  onBack: () => void;
}

function formatBRL(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value).toFixed(2).replace('.', ',');
  return `${sign}R$ ${abs}`;
}

export const FinanceScreen: React.FC<FinanceScreenProps> = ({ onBack }) => {
  const { transactions, addTransaction, deleteTransaction } = useApp();
  const [filter, setFilter] = useState<'todos' | TransactionType>('todos');

  const [modalOpen, setModalOpen] = useState(false);
  const [type, setType] = useState<TransactionType>('saida');
  const [description, setDescription] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState('Geral');

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach((t) => {
      if (t.type === 'entrada') income += t.amount;
      else expense += t.amount;
    });
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const filtered = useMemo(() => {
    if (filter === 'todos') return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const handleAdd = () => {
    const normalized = amountRaw.replace(',', '.').replace(/[^0-9.]/g, '');
    const numeric = parseFloat(normalized);
    if (!description.trim() || isNaN(numeric) || numeric <= 0) {
      Alert.alert('Dados inválidos', 'Informe uma descrição e um valor maior que zero.');
      return;
    }
    addTransaction({
      type,
      description,
      amount: numeric,
      category,
      date: getTodayKey(),
    });
    setDescription('');
    setAmountRaw('');
    setCategory('Geral');
    setModalOpen(false);
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Finanças"
        subtitle="Fluxo Pessoal"
        onBack={onBack}
        backLabel="← Áreas"
        rightAction={
          <TouchableOpacity onPress={() => setModalOpen(true)} style={styles.headerAdd}>
            <Text style={styles.headerAddText}>+ Lançar</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Resumo */}
        <View style={styles.summaryCard}>
          <Text style={styles.balanceLabel}>SALDO ATUAL</Text>
          <Text
            style={[
              styles.balanceValue,
              { color: summary.balance >= 0 ? colors.text : colors.danger },
            ]}
          >
            {formatBRL(summary.balance)}
          </Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryBox}>
              <Text style={styles.miniLabel}>ENTRADAS</Text>
              <Text style={[styles.miniVal, { color: colors.success }]}>
                {formatBRL(summary.income)}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryBox}>
              <Text style={styles.miniLabel}>SAÍDAS</Text>
              <Text style={[styles.miniVal, { color: colors.danger }]}>
                {formatBRL(summary.expense)}
              </Text>
            </View>
          </View>
        </View>

        {/* Filtros */}
        <View style={styles.filterRow}>
          {(
            [
              { key: 'todos', label: 'Todos' },
              { key: 'entrada', label: 'Entradas' },
              { key: 'saida', label: 'Saídas' },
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

        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Sem lançamentos</Text>
            <Text style={styles.emptySub}>
              Registre receitas e despesas para manter o controle claro do seu orçamento.
            </Text>
          </View>
        ) : (
          filtered.map((tx) => (
            <View key={tx.id} style={styles.txRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.txDesc}>{tx.description}</Text>
                <Text style={styles.txMeta}>
                  {tx.category} · {formatDateShort(tx.date)}
                </Text>
              </View>
              <View style={styles.txRight}>
                <Text
                  style={[
                    styles.txAmount,
                    { color: tx.type === 'entrada' ? colors.success : colors.danger },
                  ]}
                >
                  {tx.type === 'entrada' ? '+' : '-'} {formatBRL(tx.amount)}
                </Text>
                <TouchableOpacity onPress={() => deleteTransaction(tx.id)}>
                  <Text style={styles.deleteText}>×</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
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
            <Text style={styles.modalTitle}>Novo Lançamento</Text>

            <View style={styles.typeRow}>
              <TouchableOpacity
                onPress={() => setType('entrada')}
                style={[styles.typeBtn, type === 'entrada' && styles.typeBtnIncome]}
              >
                <Text
                  style={[styles.typeBtnText, type === 'entrada' && styles.typeBtnTextActive]}
                >
                  + Entrada
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setType('saida')}
                style={[styles.typeBtn, type === 'saida' && styles.typeBtnExpense]}
              >
                <Text
                  style={[styles.typeBtnText, type === 'saida' && styles.typeBtnTextActive]}
                >
                  - Saída
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Descrição (ex: Mercado, Salário, Livro)"
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={setDescription}
              autoFocus
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Valor (ex: 49,90)"
              placeholderTextColor={colors.textMuted}
              value={amountRaw}
              onChangeText={setAmountRaw}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[styles.input, { marginTop: 10 }]}
              placeholder="Categoria (ex: Alimentação, Estudos, Fixo)"
              placeholderTextColor={colors.textMuted}
              value={category}
              onChangeText={setCategory}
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
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 16,
    padding: 18,
  },
  balanceLabel: { fontSize: 10, fontWeight: '800', color: colors.accent, letterSpacing: 1.2 },
  balanceValue: { fontSize: 30, fontWeight: '800', marginTop: 4, letterSpacing: -0.5 },
  summaryRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
  },
  summaryBox: { flex: 1 },
  summaryDivider: { width: 1, backgroundColor: colors.surfaceBorder, marginHorizontal: 14 },
  miniLabel: { fontSize: 10, fontWeight: '800', color: colors.textMuted, letterSpacing: 1 },
  miniVal: { fontSize: 15, fontWeight: '800', marginTop: 3 },
  filterRow: { flexDirection: 'row', gap: 8 },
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
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 12,
    padding: 13,
  },
  txDesc: { fontSize: 14, fontWeight: '700', color: colors.text },
  txMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  txRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  txAmount: { fontSize: 14, fontWeight: '800' },
  deleteText: { fontSize: 18, color: colors.textMuted },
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
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  typeBtnIncome: { backgroundColor: colors.success, borderColor: colors.success },
  typeBtnExpense: { backgroundColor: colors.danger, borderColor: colors.danger },
  typeBtnText: { fontSize: 13, fontWeight: '800', color: colors.text },
  typeBtnTextActive: { color: '#FFFFFF' },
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

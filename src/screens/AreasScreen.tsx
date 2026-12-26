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
} from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';

interface AreasScreenProps {
  onBack: () => void;
  onNavigate: (route: AppRoute) => void;
}

const SYMBOLS = ['◈', '✦', '◎', '△', '◇', '❖', '★', '✎'];

export const AreasScreen: React.FC<AreasScreenProps> = ({ onBack, onNavigate }) => {
  const {
    plannerBlocks,
    habits,
    goals,
    learningItems,
    transactions,
    projects,
    customAreas,
    addCustomArea,
  } = useApp();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [symbol, setSymbol] = useState(SYMBOLS[0]);

  const balance = transactions.reduce(
    (acc, t) => (t.type === 'entrada' ? acc + t.amount : acc - t.amount),
    0
  );

  const builtInAreas: {
    route: AppRoute;
    symbol: string;
    title: string;
    subtitle: string;
    meta: string;
  }[] = [
    {
      route: { name: 'planner' },
      symbol: '▦',
      title: 'Planner',
      subtitle: 'Agenda semanal e blocos de foco',
      meta: `${plannerBlocks.length} ${plannerBlocks.length === 1 ? 'bloco' : 'blocos'}`,
    },
    {
      route: { name: 'habits' },
      symbol: '↻',
      title: 'Rotina / Hábitos',
      subtitle: 'Consistência diária e sequências',
      meta: `${habits.length} ${habits.length === 1 ? 'hábito' : 'hábitos'}`,
    },
    {
      route: { name: 'goals' },
      symbol: '◎',
      title: 'Metas',
      subtitle: 'Objetivos, prazos e marcos',
      meta: `${goals.length} ${goals.length === 1 ? 'meta' : 'metas'}`,
    },
    {
      route: { name: 'learning' },
      symbol: '▤',
      title: 'Cursos / Leitura',
      subtitle: 'Livros, aulas e progresso',
      meta: `${learningItems.length} ${learningItems.length === 1 ? 'item' : 'itens'}`,
    },
    {
      route: { name: 'finance' },
      symbol: '¤',
      title: 'Finanças',
      subtitle: 'Entradas, saídas e saldo',
      meta: `R$ ${balance.toFixed(2).replace('.', ',')}`,
    },
    {
      route: { name: 'projects' },
      symbol: '◫',
      title: 'Projetos',
      subtitle: 'Escopo, status e entregas',
      meta: `${projects.length} ${projects.length === 1 ? 'projeto' : 'projetos'}`,
    },
  ];

  const handleCreateArea = () => {
    if (!name.trim()) return;
    const created = addCustomArea(name, description, symbol);
    setName('');
    setDescription('');
    setSymbol(SYMBOLS[0]);
    setCreateOpen(false);
    onNavigate({ name: 'custom-area', areaId: created.id });
  };

  return (
    <View style={styles.container}>
      <PageHeader
        title="Áreas"
        subtitle="Sistema de Vida"
        onBack={onBack}
        backLabel="← Início"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>ÁREAS PRINCIPAIS</Text>

        <View style={styles.grid}>
          {builtInAreas.map((area) => (
            <TouchableOpacity
              key={area.title}
              style={styles.card}
              activeOpacity={0.78}
              onPress={() => onNavigate(area.route)}
            >
              <View style={styles.cardTop}>
                <View style={styles.symbolBadge}>
                  <Text style={styles.symbolText}>{area.symbol}</Text>
                </View>
                <Text style={styles.arrow}>→</Text>
              </View>
              <Text style={styles.cardTitle}>{area.title}</Text>
              <Text style={styles.cardSubtitle} numberOfLines={2}>
                {area.subtitle}
              </Text>
              <Text style={styles.cardMeta}>{area.meta}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Áreas Expandidas / Customizadas */}
        <View style={styles.customHeader}>
          <Text style={styles.sectionLabel}>ÁREAS PERSONALIZADAS</Text>
          <TouchableOpacity onPress={() => setCreateOpen(true)} activeOpacity={0.7}>
            <Text style={styles.addLink}>+ Expandir</Text>
          </TouchableOpacity>
        </View>

        {customAreas.length > 0 && (
          <View style={styles.grid}>
            {customAreas.map((area) => (
              <TouchableOpacity
                key={area.id}
                style={styles.card}
                activeOpacity={0.78}
                onPress={() => onNavigate({ name: 'custom-area', areaId: area.id })}
              >
                <View style={styles.cardTop}>
                  <View style={styles.symbolBadge}>
                    <Text style={styles.symbolText}>{area.symbol}</Text>
                  </View>
                  <Text style={styles.arrow}>→</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {area.name}
                </Text>
                <Text style={styles.cardSubtitle} numberOfLines={2}>
                  {area.description}
                </Text>
                <Text style={styles.cardMeta}>
                  {area.items.length} itens · {area.notes.length} notas
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.expandCard}
          activeOpacity={0.75}
          onPress={() => setCreateOpen(true)}
        >
          <Text style={styles.expandIcon}>+</Text>
          <View style={styles.expandTextWrap}>
            <Text style={styles.expandTitle}>Nova Área</Text>
            <Text style={styles.expandSub}>
              Expanda o goBeyond com novas categorias (ex: Saúde, Idiomas, Música...)
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal: Criar Nova Área */}
      <Modal
        visible={createOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Criar Nova Área</Text>
            <Text style={styles.modalSub}>
              A nova área terá checklist e caderno de anotações próprios.
            </Text>

            <Text style={styles.fieldLabel}>Símbolo</Text>
            <View style={styles.symbolPicker}>
              {SYMBOLS.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSymbol(s)}
                  style={[
                    styles.symbolOption,
                    symbol === s && styles.symbolOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.symbolOptionText,
                      symbol === s && styles.symbolOptionTextSelected,
                    ]}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Nome da área</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Saúde, Idiomas, Música..."
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <Text style={[styles.fieldLabel, { marginTop: 12 }]}>Descrição (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Para que você vai usar este espaço?"
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={setDescription}
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setCreateOpen(false)}
                style={styles.modalBtn}
              />
              <Button
                title="Criar Área"
                onPress={handleCreateArea}
                style={styles.modalBtn}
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
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 22,
  },
  card: {
    width: '48.3%',
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 15,
    minHeight: 142,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  symbolBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolText: {
    fontSize: 17,
    color: colors.accent,
    fontWeight: '700',
  },
  arrow: {
    fontSize: 15,
    color: colors.textMuted,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: 10,
  },
  cardMeta: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  customHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addLink: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent,
    marginBottom: 12,
  },
  expandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surfaceLight,
  },
  expandIcon: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.accent,
    width: 32,
    textAlign: 'center',
  },
  expandTextWrap: {
    flex: 1,
  },
  expandTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 2,
  },
  expandSub: {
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
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
  },
  modalSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  symbolPicker: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  symbolOption: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  symbolOptionText: {
    fontSize: 16,
    color: colors.text,
  },
  symbolOptionTextSelected: {
    color: colors.background,
  },
  input: {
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
    marginTop: 18,
  },
  modalBtn: {
    flex: 1,
    height: 46,
  },
});

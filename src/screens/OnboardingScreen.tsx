import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const OnboardingScreen: React.FC = () => {
  const { setGoalAndReason, isCalibrating } = useApp();
  const [goal, setGoal] = useState('');
  const [reason, setReason] = useState('');

  const handleStart = async () => {
    if (!goal.trim() || !reason.trim()) {
      Alert.alert(
        'Campos obrigatórios',
        'Por favor, preencha o seu objetivo e o seu motivo profundo para que a IA possa calibrar sua primeira tarefa.'
      );
      return;
    }

    try {
      await setGoalAndReason(goal, reason);
    } catch (err: any) {
      Alert.alert('Erro ao iniciar', err.message || 'Ocorreu um erro ao calibrar o objetivo.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardContainer}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.badge}>MUDANÇA DE IDENTIDADE</Text>
          <Text style={styles.title}>Defina sua Inércia</Text>
          <Text style={styles.subtitle}>
            O goBeyond utiliza controle em malha fechada. Nós transformamos o seu objetivo abstrato em
            micro-tarefas irrisórias para construir hábitos no Estado de Fluxo.
          </Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>O que você quer alcançar?</Text>
            <Text style={styles.sublabel}>
              Ex: "Aprender a programar em Rust", "Ler livros com consistência", "Dominar cálculo"
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o objetivo que deseja construir..."
              placeholderTextColor={colors.textMuted}
              value={goal}
              onChangeText={setGoal}
              multiline
              numberOfLines={2}
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Por que isso é importante para quem você quer se tornar?</Text>
            <Text style={styles.sublabel}>
              A identidade molda o hábito. Ex: "Quero me tornar um engenheiro criativo e disciplinado"
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Explique o motivo profundo da sua transformação..."
              placeholderTextColor={colors.textMuted}
              value={reason}
              onChangeText={setReason}
              multiline
              numberOfLines={4}
            />
          </View>
        </Card>

        <View style={styles.footer}>
          <Button
            title={isCalibrating ? 'Calibrando primeira tarefa...' : 'Começar Minha Jornada'}
            onPress={handleStart}
            loading={isCalibrating}
          />
          <Text style={styles.hint}>
            Sua primeira tarefa será propositalmente minúscula (2 a 5 minutos) para eliminar atrito.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 20,
    marginBottom: 24,
  },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primaryLight,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  card: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  sublabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 12,
    lineHeight: 17,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: 12,
    padding: 14,
    color: colors.text,
    fontSize: 15,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  separator: {
    height: 1,
    backgroundColor: colors.surfaceBorder,
    marginVertical: 18,
  },
  footer: {
    marginTop: 8,
    marginBottom: 20,
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 12,
    lineHeight: 18,
  },
});

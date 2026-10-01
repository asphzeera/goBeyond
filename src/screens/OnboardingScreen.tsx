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
        'Por favor, preencha o seu objetivo e o seu motivo profundo para que a IA possa criar sua primeira tarefa.'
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
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets={true}
      >
        <View style={styles.header}>
          <Text style={styles.badge}>MUDANÇA DE IDENTIDADE · CADERNO DE CAMPO</Text>
          <Text style={styles.title}>Defina sua Inércia</Text>
          <Text style={styles.subtitle}>
            O goBeyond utiliza controle em malha fechada. A IA avalia o seu propósito e julga o
            próximo passo exato para mantê-lo no Estado de Fluxo.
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
              A identidade molda o hábito. Ex: "Quero me tornar um estudante disciplinado e com autonomia"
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
            title={isCalibrating ? 'Julgando primeiro passo...' : 'Começar Minha Jornada'}
            onPress={handleStart}
            loading={isCalibrating}
          />
          <Text style={styles.hint}>
            Sua primeira tarefa será propositalmente minúscula (2 a 5 minutos) para eliminar inércia.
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 140, // Espaço extra para o teclado nunca cobrir os inputs
  },
  header: {
    marginTop: 12,
    marginBottom: 22,
  },
  badge: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1.4,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  card: {
    marginBottom: 20,
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 4,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  sublabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 10,
    lineHeight: 17,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    padding: 14,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  separator: {
    height: 1,
    backgroundColor: colors.surfaceBorder,
    marginVertical: 18,
  },
  footer: {
    marginTop: 6,
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 12,
    lineHeight: 18,
  },
});

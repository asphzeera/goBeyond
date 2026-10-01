import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { DifficultyRating } from '../types';

interface RatingSelectorProps {
  value: DifficultyRating | null;
  onChange: (val: DifficultyRating) => void;
}

const DESCRIPTIONS: Record<DifficultyRating, string> = {
  1: 'Muito fácil (quase nenhum esforço)',
  2: 'Fácil (tranquilo de executar)',
  3: 'Equilibrado (zona ideal de fluxo)',
  4: 'Difícil (alta carga cognitiva)',
  5: 'Exaustivo (quase desistiu)',
};

export const RatingSelector: React.FC<RatingSelectorProps> = ({ value, onChange }) => {
  const options: DifficultyRating[] = [1, 2, 3, 4, 5];

  return (
    <View style={styles.container}>
      <View style={styles.buttonsRow}>
        {options.map((item) => {
          const isSelected = value === item;
          return (
            <TouchableOpacity
              key={item}
              activeOpacity={0.75}
              onPress={() => onChange(item)}
              style={[
                styles.ratingButton,
                isSelected && styles.ratingButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.ratingText,
                  isSelected && styles.ratingTextSelected,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {value ? (
        <View style={styles.feedbackContainer}>
          <Text style={styles.feedbackText}>{DESCRIPTIONS[value]}</Text>
        </View>
      ) : (
        <View style={styles.feedbackContainer}>
          <Text style={styles.placeholderText}>Selecione a percepção de 1 a 5</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  ratingButton: {
    flex: 1,
    height: 52,
    borderRadius: 10,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  ratingTextSelected: {
    color: colors.background,
  },
  feedbackContainer: {
    marginTop: 12,
    alignItems: 'center',
    minHeight: 24,
  },
  feedbackText: {
    fontSize: 13,
    color: colors.accent,
    fontWeight: '700',
  },
  placeholderText: {
    fontSize: 13,
    color: colors.textMuted,
  },
});

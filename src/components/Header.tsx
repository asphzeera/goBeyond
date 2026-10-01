import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface HeaderProps {
  dayNumber?: number;
  onOpenSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ dayNumber, onOpenSettings }) => {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.brandTitle}>goBeyond</Text>
        <Text style={styles.brandSubtitle}>
          {dayNumber ? `CICLO DIÁRIO · DIA ${dayNumber}` : 'AUTODIDATISMO & FLUXO'}
        </Text>
      </View>

      {onOpenSettings && (
        <TouchableOpacity
          onPress={onOpenSettings}
          style={styles.settingsButton}
          activeOpacity={0.7}
        >
          <Text style={styles.settingsIcon}>⚙</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryLight,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 18,
    color: colors.textSecondary,
  },
});

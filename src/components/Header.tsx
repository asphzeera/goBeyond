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
          {dayNumber ? `CICLO DE ESTUDO · DIA ${dayNumber}` : 'AUTODIDATISMO & FLUXO'}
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
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.surfaceBorder,
    backgroundColor: colors.background,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1.3,
    marginTop: 2,
  },
  settingsButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 17,
    color: colors.textSecondary,
  },
});

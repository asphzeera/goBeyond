import React, { useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { colors } from './src/theme/colors';
import { AppProvider, useApp } from './src/context/AppContext';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { FeedbackScreen } from './src/screens/FeedbackScreen';
import { SettingsModal } from './src/screens/SettingsModal';

const MainNavigator: React.FC = () => {
  const { objective, isLoading } = useApp();
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'feedback'>('dashboard');
  const [settingsVisible, setSettingsVisible] = useState(false);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Se ainda não há objetivo cadastrado, exibe Tela 1 (Onboarding)
  if (!objective) {
    return <OnboardingScreen />;
  }

  // Telas da rotina diária
  return (
    <View style={styles.fullScreen}>
      {currentScreen === 'dashboard' ? (
        <DashboardScreen
          onOpenFeedback={() => setCurrentScreen('feedback')}
          onOpenSettings={() => setSettingsVisible(true)}
        />
      ) : (
        <FeedbackScreen
          onBack={() => setCurrentScreen('dashboard')}
          onSuccess={() => setCurrentScreen('dashboard')}
        />
      )}

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <AppProvider>
          <MainNavigator />
        </AppProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fullScreen: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ActivityIndicator, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { colors } from './src/theme/colors';
import { AppProvider, useApp } from './src/context/AppContext';
import { AppRoute, DateKey } from './src/types';
import { getTodayKey } from './src/utils/date';
import { HomeScreen } from './src/screens/HomeScreen';
import { NoteEditorScreen } from './src/screens/NoteEditorScreen';
import { AreasScreen } from './src/screens/AreasScreen';
import { PlannerScreen } from './src/screens/areas/PlannerScreen';
import { HabitsScreen } from './src/screens/areas/HabitsScreen';
import { GoalsScreen } from './src/screens/areas/GoalsScreen';
import { LearningScreen } from './src/screens/areas/LearningScreen';
import { FinanceScreen } from './src/screens/areas/FinanceScreen';
import { ProjectsScreen } from './src/screens/areas/ProjectsScreen';
import { CustomAreaScreen } from './src/screens/areas/CustomAreaScreen';

const LauncherNavigator: React.FC = () => {
  const { isLoading } = useApp();
  const [selectedDate, setSelectedDate] = useState<DateKey>(getTodayKey());
  const [stack, setStack] = useState<AppRoute[]>([{ name: 'home' }]);

  const currentRoute = stack[stack.length - 1];

  const pushRoute = (route: AppRoute) => {
    setStack((prev) => [...prev, route]);
  };

  const popRoute = () => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  // Comportamento de Launcher no Android: voltar navega na pilha e não fecha a Home
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        popRoute();
        return true;
      }
      return true;
    });
    return () => subscription.remove();
  }, [stack.length]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  switch (currentRoute.name) {
    case 'home':
      return (
        <HomeScreen
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onOpenNote={(date, noteId) => pushRoute({ name: 'note-editor', date, noteId })}
          onOpenAreas={() => pushRoute({ name: 'areas' })}
        />
      );
    case 'note-editor':
      return (
        <NoteEditorScreen
          date={currentRoute.date}
          noteId={currentRoute.noteId}
          onBack={popRoute}
        />
      );
    case 'areas':
      return <AreasScreen onBack={popRoute} onNavigate={pushRoute} />;
    case 'planner':
      return <PlannerScreen onBack={popRoute} />;
    case 'habits':
      return <HabitsScreen onBack={popRoute} />;
    case 'goals':
      return <GoalsScreen onBack={popRoute} />;
    case 'learning':
      return <LearningScreen onBack={popRoute} />;
    case 'finance':
      return <FinanceScreen onBack={popRoute} />;
    case 'projects':
      return <ProjectsScreen onBack={popRoute} />;
    case 'custom-area':
      return <CustomAreaScreen areaId={currentRoute.areaId} onBack={popRoute} />;
  }
};

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <AppProvider>
          <LauncherNavigator />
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
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

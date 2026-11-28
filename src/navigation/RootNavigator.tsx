import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { AccountScreen } from '../screens/AccountScreen';
import { AgendaScreen } from '../screens/AgendaScreen';
import { ChangePasswordScreen } from '../screens/ChangePasswordScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MenuScreen } from '../screens/MenuScreen';
import { PercentageScreen } from '../screens/PercentageScreen';
import { PerformanceScreen } from '../screens/PerformanceScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { StudyTimeScreen } from '../screens/StudyTimeScreen';
import { StudyTotalScreen } from '../screens/StudyTotalScreen';
import { SubjectDetailScreen } from '../screens/SubjectDetailScreen';
import { SubjectFormScreen } from '../screens/SubjectFormScreen';
import { SubjectsScreen } from '../screens/SubjectsScreen';
import { TaskFormScreen } from '../screens/TaskFormScreen';
import { TasksScreen } from '../screens/TasksScreen';
import { TimerScreen } from '../screens/TimerScreen';
import { WeeklyGoalScreen } from '../screens/WeeklyGoalScreen';
import { useSession } from '../stores/session';
import { colors } from '../theme/tokens';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    text: colors.primary,
    primary: colors.primary,
    border: colors.outlineVariant,
    notification: colors.secondary,
  },
};

interface RootNavigatorProps {
  /** False while the minimum splash time is still running. */
  ready: boolean;
}

export function RootNavigator({ ready }: RootNavigatorProps) {
  const status = useSession((state) => state.status);

  if (!ready || status === 'bootstrapping') {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        {status === 'unauthenticated' ? (
          <Stack.Group screenOptions={{ animation: 'fade' }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Menu" component={MenuScreen} />
            <Stack.Screen name="Agenda" component={AgendaScreen} />
            <Stack.Screen name="Tasks" component={TasksScreen} />
            <Stack.Screen name="TaskForm" component={TaskFormScreen} />
            <Stack.Screen name="StudyTime" component={StudyTimeScreen} />
            <Stack.Screen name="StudyTotal" component={StudyTotalScreen} />
            <Stack.Screen name="Timer" component={TimerScreen} />
            <Stack.Screen name="Percentage" component={PercentageScreen} />
            <Stack.Screen name="Performance" component={PerformanceScreen} />
            <Stack.Screen name="Subjects" component={SubjectsScreen} />
            <Stack.Screen name="SubjectForm" component={SubjectFormScreen} />
            <Stack.Screen name="SubjectDetail" component={SubjectDetailScreen} />
            <Stack.Screen name="Account" component={AccountScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="WeeklyGoal" component={WeeklyGoalScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PreferencesState {
  /** Weekly goal is not readable from the API — persisted per device (RN-ME02). */
  weeklyGoalHours: number;
  weeklyGoalSet: boolean;
  notificationsEnabled: boolean;
  notificationsAsked: boolean;
  lastNotificationDate: string | null;
  setWeeklyGoal: (hours: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  markNotificationsAsked: () => void;
  setLastNotificationDate: (iso: string) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      weeklyGoalHours: 10,
      weeklyGoalSet: false,
      notificationsEnabled: false,
      notificationsAsked: false,
      lastNotificationDate: null,
      setWeeklyGoal: (hours) => set({ weeklyGoalHours: hours, weeklyGoalSet: true }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled, notificationsAsked: true }),
      markNotificationsAsked: () => set({ notificationsAsked: true }),
      setLastNotificationDate: (iso) => set({ lastNotificationDate: iso }),
    }),
    {
      name: 'eranitor.preferences',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

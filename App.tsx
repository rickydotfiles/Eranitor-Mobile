import {
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_700Bold,
  Roboto_900Black,
  useFonts,
} from '@expo-google-fonts/roboto';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { configureNotifications } from './src/lib/notifications';
import { usuarioApi } from './src/api/endpoints';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useSession } from './src/stores/session';
import { colors } from './src/theme/tokens';

// Keep the native splash visible until fonts are ready and the minimum
// brand time has elapsed.
void SplashScreen.preventAutoHideAsync();

const MIN_SPLASH_MS = 900;

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export default function App() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_700Bold,
    Roboto_900Black,
  });

  const status = useSession((state) => state.status);
  const hydrate = useSession((state) => state.hydrate);
  const usuario = useSession((state) => state.usuario);

  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    void hydrate();
    void configureNotifications();
    const timer = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [hydrate]);

  // Clear cached server data whenever the session ends so a new user never
  // sees the previous account's data.
  useEffect(() => {
    if (status === 'unauthenticated') {
      queryClient.clear();
    }
  }, [status, queryClient]);

  // If the tokens were restored but the cached user is missing, fetch it so
  // the authenticated queries (which depend on idUsuario) can run.
  useEffect(() => {
    if (status !== 'authenticated' || usuario) return;
    let active = true;
    usuarioApi
      .me()
      .then((profile) => {
        if (active) void useSession.getState().updateUsuario(profile);
      })
      .catch(() => {
        // Keep the session; the first 401 will trigger refresh/sign-out.
      });
    return () => {
      active = false;
    };
  }, [status, usuario]);

  const fontsReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    if (fontsReady && minElapsed) {
      void SplashScreen.hideAsync();
    }
  }, [fontsReady, minElapsed]);

  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <RootNavigator ready={minElapsed} />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

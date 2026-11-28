import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { LoginResponse, UsuarioResponse } from '../api/types';
import { deleteSecureItem, getSecureItem, setSecureItem } from '../lib/secureStorage';

const ACCESS_KEY = 'eranitor.accessToken';
const REFRESH_KEY = 'eranitor.refreshToken';
const USER_KEY = 'eranitor.usuario';

export type SessionStatus = 'bootstrapping' | 'authenticated' | 'unauthenticated';

interface SessionState {
  status: SessionStatus;
  usuario: UsuarioResponse | null;
  accessToken: string | null;
  refreshToken: string | null;
  signIn: (response: LoginResponse) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  setTokens: (access: string, refresh: string, usuario?: UsuarioResponse) => Promise<void>;
  updateUsuario: (usuario: UsuarioResponse) => Promise<void>;
}

export const useSession = create<SessionState>((set, get) => ({
  status: 'bootstrapping',
  usuario: null,
  accessToken: null,
  refreshToken: null,

  signIn: async (response) => {
    await Promise.all([
      setSecureItem(ACCESS_KEY, response.token),
      setSecureItem(REFRESH_KEY, response.refreshToken),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(response.usuario)),
    ]);
    set({
      status: 'authenticated',
      usuario: response.usuario,
      accessToken: response.token,
      refreshToken: response.refreshToken,
    });
  },

  signOut: async () => {
    await Promise.all([
      deleteSecureItem(ACCESS_KEY),
      deleteSecureItem(REFRESH_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
    set({
      status: 'unauthenticated',
      usuario: null,
      accessToken: null,
      refreshToken: null,
    });
  },

  hydrate: async () => {
    try {
      const [access, refresh, userJson] = await Promise.all([
        getSecureItem(ACCESS_KEY),
        getSecureItem(REFRESH_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);

      if (!access || !refresh) {
        set({ status: 'unauthenticated', usuario: null, accessToken: null, refreshToken: null });
        return;
      }

      let usuario: UsuarioResponse | null = null;
      if (userJson) {
        try {
          usuario = JSON.parse(userJson) as UsuarioResponse;
        } catch {
          usuario = null;
        }
      }

      set({ status: 'authenticated', usuario, accessToken: access, refreshToken: refresh });
    } catch {
      set({ status: 'unauthenticated', usuario: null, accessToken: null, refreshToken: null });
    }
  },

  setTokens: async (access, refresh, usuario) => {
    await Promise.all([setSecureItem(ACCESS_KEY, access), setSecureItem(REFRESH_KEY, refresh)]);
    if (usuario) {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(usuario));
    }
    set({
      accessToken: access,
      refreshToken: refresh,
      status: 'authenticated',
      ...(usuario ? { usuario } : {}),
    });
  },

  updateUsuario: async (usuario) => {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(usuario));
    set({ usuario });
  },
}));

export function getSessionUser(): UsuarioResponse | null {
  return useSession.getState().usuario;
}

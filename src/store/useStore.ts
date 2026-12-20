import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from 'firebase/auth';

type Theme = 'light' | 'dark';
type Language = 'en' | 'hi' | 'or';

interface AppState {
  theme: Theme;
  language: Language;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  authReady: boolean;
  setAuthReady: (authReady: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      language: 'en',
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      user: null,
      setUser: (user) => set({ user }),
      isAdmin: false,
      setIsAdmin: (isAdmin) => set({ isAdmin }),
      authReady: false,
      setAuthReady: (authReady) => set({ authReady }),
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({ theme: state.theme, language: state.language }),
    }
  )
);

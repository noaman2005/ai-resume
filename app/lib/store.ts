import { create } from 'zustand';

interface PuterStore {
  _hasHydrated: boolean;
  puterReady: boolean;
  error: string | null;
  isAuthenticated: boolean;
  init: () => void;
  checkAuthStatus: () => void;
  setHasHydrated: (state: boolean) => void;
}

const getPuter = (): typeof window.puter | null => {
  if (typeof window === 'undefined') return null;
  return 'puter' in window ? window.puter : null;
};

export const usePuterStore = create<PuterStore>((set, get) => ({
  _hasHydrated: false,
  puterReady: false,
  error: null,
  isAuthenticated: false,

  setHasHydrated: (state) => set({ _hasHydrated: state }),

  init: () => {
    if (typeof window === 'undefined') return;
    
    const puter = getPuter();
    if (puter) {
      set({ puterReady: true });
      get().checkAuthStatus();
      return;
    }

    const interval = setInterval(() => {
      if (getPuter()) {
        clearInterval(interval);
        set({ puterReady: true });
        get().checkAuthStatus();
      }
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      if (!getPuter()) {
        set({ error: "Puter.js failed to load within 10 seconds" });
      }
    }, 10000);
  },

  checkAuthStatus: async () => {
    const puter = getPuter();
    if (!puter) return;

    try {
      const token = await puter.auth.token();
      set({ isAuthenticated: !!token });
    } catch (error) {
      set({ isAuthenticated: false });
    }
  }
}));
// the visitor's answer to the consent banner, kept in localStorage
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Consent = 'granted' | 'denied' | 'unset';

interface ConsentState {
  consent: Consent;
  /** whether the stored answer was read, `consent` means nothing before */
  loaded: boolean;
  setConsent: (consent: Consent) => void;
}

const storageKey = 'analytics-consent';

// blocked storage throws, the answer then lasts until a reload
const safeStorage = {
  getItem(name: string) {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem(name: string, value: string) {
    try {
      localStorage.setItem(name, value);
    } catch {}
  },
  removeItem(name: string) {
    try {
      localStorage.removeItem(name);
    } catch {}
  },
};

export const useConsentStore = create<ConsentState>()(
  persist(
    (set) => ({
      consent: 'unset',
      loaded: false,
      setConsent: (consent) => set({ consent }),
    }),
    {
      name: storageKey,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ consent }) => ({ consent }),
      // read after hydration, as the server has no answer
      skipHydration: true,
      // also runs when the stored value cannot be read, to ask again
      onRehydrateStorage: () => () => useConsentStore.setState({ loaded: true }),
    },
  ),
);

/** reads the stored answer, and again when another tab changes it, returns a function to stop */
export function syncConsent() {
  const read = () => void useConsentStore.persist.rehydrate();
  const onStorage = (e: StorageEvent) => {
    // a deleted key is left alone, reading it would write this tab's old answer back
    if (e.key === storageKey && e.newValue !== null) read();
  };

  read();
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

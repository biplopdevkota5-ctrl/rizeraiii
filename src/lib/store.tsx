'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type AIModelMode = 'Novaris Normal' | 'Novaris Deluxe' | 'Novaris Premium';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  imageUrl?: string;
  isGeneratedImage?: boolean;
  timestamp: number;
}

export interface AppState {
  currentSessionId: string | null;
  selectedMode: AIModelMode;
  theme: 'dark' | 'light';
  unlockedModes: AIModelMode[];
  upgradeModalOpen: boolean;
  upgradeTargetPlan: 'deluxe' | 'premium' | null;
}

interface AppStoreContextType extends AppState {
  isHydrated: boolean;
  setMode: (mode: AIModelMode) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  clearHistory: () => void;
  setCurrentSession: (id: string | null) => void;
  unlockMode: (mode: AIModelMode) => void;
  openUpgradeModal: (plan: 'deluxe' | 'premium') => void;
  closeUpgradeModal: () => void;
}

const AppStoreContext = createContext<AppStoreContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'novaris_ui_config_v5_prod';

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [state, setState] = useState<AppState>({
    currentSessionId: null,
    selectedMode: 'Novaris Normal',
    theme: 'dark',
    unlockedModes: ['Novaris Normal'],
    upgradeModalOpen: false,
    upgradeTargetPlan: null,
  });

  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState(prev => ({
          ...prev,
          theme: parsed.theme || 'dark',
          selectedMode: parsed.selectedMode || 'Novaris Normal',
          unlockedModes: parsed.unlockedModes || ['Novaris Normal'],
        }));
      } catch (e) {
        console.error("Failed to load neural state", e);
      }
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        selectedMode: state.selectedMode,
        unlockedModes: state.unlockedModes,
      }));
      
      if (state.theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }
    }
  }, [state.theme, state.selectedMode, state.unlockedModes, isHydrated]);

  const setMode = (mode: AIModelMode) => setState(prev => ({ ...prev, selectedMode: mode }));
  const setTheme = (theme: 'dark' | 'light') => setState(prev => ({ ...prev, theme }));
  const setCurrentSession = (id: string | null) => setState(prev => ({ ...prev, currentSessionId: id }));
  const unlockMode = (mode: AIModelMode) => setState(prev => ({
    ...prev,
    unlockedModes: prev.unlockedModes.includes(mode) ? prev.unlockedModes : [...prev.unlockedModes, mode]
  }));
  
  const openUpgradeModal = (plan: 'deluxe' | 'premium') => setState(prev => ({ ...prev, upgradeModalOpen: true, upgradeTargetPlan: plan }));
  const closeUpgradeModal = () => setState(prev => ({ ...prev, upgradeModalOpen: false, upgradeTargetPlan: null }));

  const clearHistory = () => {
    setState(prev => ({ ...prev, currentSessionId: null }));
  };

  return (
    <AppStoreContext.Provider value={{
      ...state,
      isHydrated,
      setMode,
      setTheme,
      clearHistory,
      setCurrentSession,
      unlockMode,
      openUpgradeModal,
      closeUpgradeModal
    }}>
      {children}
    </AppStoreContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppStoreContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppStoreProvider');
  }
  return context;
};

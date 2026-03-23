import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings, Theme } from '../types';

const defaultTheme: Theme = {
  id: 'dark',
  name: 'Dark',
  dark: true,
  colors: {
    primary: '#3b82f6',
    secondary: '#6366f1',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    border: '#334155',
    accent: '#06b6d4',
  },
};

const lightTheme: Theme = {
  id: 'light',
  name: 'Light',
  dark: false,
  colors: {
    primary: '#3b82f6',
    secondary: '#6366f1',
    background: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
    textSecondary: '#64748b',
    border: '#e2e8f0',
    accent: '#06b6d4',
  },
};

const oceanTheme: Theme = {
  id: 'ocean',
  name: 'Ocean',
  dark: true,
  colors: {
    primary: '#06b6d4',
    secondary: '#0891b2',
    background: '#0c1e2e',
    surface: '#164e63',
    text: '#e0f2fe',
    textSecondary: '#67e8f9',
    border: '#155e75',
    accent: '#22d3ee',
  },
};

const sunsetTheme: Theme = {
  id: 'sunset',
  name: 'Sunset',
  dark: true,
  colors: {
    primary: '#f97316',
    secondary: '#ea580c',
    background: '#1c0f0a',
    surface: '#431407',
    text: '#fed7aa',
    textSecondary: '#fdba74',
    border: '#7c2d12',
    accent: '#fb923c',
  },
};

const forestTheme: Theme = {
  id: 'forest',
  name: 'Forest',
  dark: true,
  colors: {
    primary: '#22c55e',
    secondary: '#16a34a',
    background: '#0a1410',
    surface: '#14532d',
    text: '#dcfce7',
    textSecondary: '#86efac',
    border: '#166534',
    accent: '#4ade80',
  },
};

const purpleTheme: Theme = {
  id: 'purple',
  name: 'Purple Dream',
  dark: true,
  colors: {
    primary: '#a855f7',
    secondary: '#9333ea',
    background: '#1e1024',
    surface: '#581c87',
    text: '#f3e8ff',
    textSecondary: '#d8b4fe',
    border: '#6b21a8',
    accent: '#c084fc',
  },
};

const roseTheme: Theme = {
  id: 'rose',
  name: 'Rose',
  dark: true,
  colors: {
    primary: '#f43f5e',
    secondary: '#e11d48',
    background: '#1f0a0f',
    surface: '#881337',
    text: '#ffe4e6',
    textSecondary: '#fda4af',
    border: '#9f1239',
    accent: '#fb7185',
  },
};

const midnightTheme: Theme = {
  id: 'midnight',
  name: 'Midnight',
  dark: true,
  colors: {
    primary: '#6366f1',
    secondary: '#4f46e5',
    background: '#0a0a1a',
    surface: '#1e1b4b',
    text: '#e0e7ff',
    textSecondary: '#a5b4fc',
    border: '#312e81',
    accent: '#818cf8',
  },
};

const nordTheme: Theme = {
  id: 'nord',
  name: 'Nord',
  dark: true,
  colors: {
    primary: '#88c0d0',
    secondary: '#81a1c1',
    background: '#2e3440',
    surface: '#3b4252',
    text: '#eceff4',
    textSecondary: '#d8dee9',
    border: '#4c566a',
    accent: '#8fbcbb',
  },
};

export const themes = {
  dark: defaultTheme,
  light: lightTheme,
  ocean: oceanTheme,
  sunset: sunsetTheme,
  forest: forestTheme,
  purple: purpleTheme,
  rose: roseTheme,
  midnight: midnightTheme,
  nord: nordTheme,
};

type DockPosition = 'bottom' | 'left' | 'right' | 'top';

interface SettingsStore extends Settings {
  dockPosition: DockPosition;
  setTheme: (theme: Theme) => void;
  setWallpaper: (wallpaper: string) => void;
  setFontSize: (size: number) => void;
  setAnimations: (enabled: boolean) => void;
  setNotifications: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  setDockPosition: (position: DockPosition) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: defaultTheme,
      wallpaper: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920&q=80',
      fontSize: 14,
      animations: true,
      notifications: true,
      volume: 50,
      dockPosition: 'bottom',

      setTheme: (theme) => set({ theme }),
      setWallpaper: (wallpaper) => set({ wallpaper }),
      setFontSize: (fontSize) => set({ fontSize }),
      setAnimations: (animations) => set({ animations }),
      setNotifications: (notifications) => set({ notifications }),
      setVolume: (volume) => set({ volume }),
      setDockPosition: (dockPosition) => set({ dockPosition }),
    }),
    {
      name: 'webos-settings',
    }
  )
);

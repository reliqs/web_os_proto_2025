import { create } from 'zustand';
import type { WindowState } from '../types';
import { getAppById } from '../utils/appRegistry';

interface WindowStore {
  windows: WindowState[];
  nextZIndex: number;
  openWindow: (appId: string, title: string, icon: string, props?: Record<string, any>) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, position: { x: number; y: number }) => void;
  updateWindowSize: (id: string, size: { width: number; height: number }) => void;
  updateWindowGridCell: (id: string, gridCell: { col: number; row: number; width: number; height: number }) => void;
  getWindow: (id: string) => WindowState | undefined;
  getFocusedWindow: () => WindowState | undefined;
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  nextZIndex: 1000,

  openWindow: (appId, title, icon, props) => {
    // Check if window with same appId already exists
    const existingWindow = get().windows.find((w) => w.appId === appId);

    if (existingWindow) {
      // Update props if provided BEFORE focusing
      if (props) {
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === existingWindow.id ? { ...w, props } : w
          ),
        }));
      }

      // Focus the existing window with a microtask delay to ensure state updates are applied
      setTimeout(() => {
        get().focusWindow(existingWindow.id);
      }, 0);
      return;
    }

    // Get app config to use its default size
    const app = getAppById(appId);
    const defaultSize = app?.defaultSize || { width: 800, height: 600 };

    // Create new window if none exists
    const id = `window-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const currentZIndex = get().nextZIndex;
    const newWindow: WindowState = {
      id,
      title,
      appId,
      icon,
      isMinimized: false,
      isMaximized: false,
      isFocused: false, // Set to false initially
      position: { x: 100 + get().windows.length * 30, y: 50 + get().windows.length * 30 },
      size: defaultSize,
      zIndex: currentZIndex,
      props,
    };

    set((state) => ({
      windows: state.windows.concat(newWindow),
      nextZIndex: state.nextZIndex + 1,
    }));

    // Focus the new window after it's been added
    setTimeout(() => {
      get().focusWindow(id);
    }, 0);
  },

  closeWindow: (id) => {
    set((state) => ({
      windows: state.windows.filter((w) => w.id !== id),
    }));
  },

  minimizeWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: !w.isMinimized, isFocused: false } : w
      ),
    }));
  },

  maximizeWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
      ),
    }));
  },

  focusWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id
          ? { ...w, isFocused: true, isMinimized: false, zIndex: state.nextZIndex }
          : { ...w, isFocused: false }
      ),
      nextZIndex: state.nextZIndex + 1,
    }));
  },

  updateWindowPosition: (id, position) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, position } : w
      ),
    }));
  },

  updateWindowSize: (id, size) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, size } : w
      ),
    }));
  },

  updateWindowGridCell: (id, gridCell) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, gridCell } : w
      ),
    }));
  },

  getWindow: (id) => {
    return get().windows.find((w) => w.id === id);
  },

  getFocusedWindow: () => {
    return get().windows.find((w) => w.isFocused);
  },
}));

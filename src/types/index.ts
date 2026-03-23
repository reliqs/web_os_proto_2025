// File System Types
export interface FileSystemNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  parentId: string | null;
  content?: string | Blob;
  size?: number;
  mimeType?: string;
  createdAt: Date;
  modifiedAt: Date;
  icon?: string;
}

export interface FileTreeNode extends FileSystemNode {
  children?: FileTreeNode[];
}

// Window Types
export interface WindowState {
  id: string;
  title: string;
  appId: string;
  icon: string;
  isMinimized: boolean;
  isMaximized: boolean;
  isFocused: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  props?: Record<string, any>;
  gridCell?: { col: number; row: number; width: number; height: number }; // Bento grid position
}

// App Types
export interface AppConfig {
  id: string;
  name: string;
  icon: string | React.ComponentType<any>;
  component: React.ComponentType<any>;
  defaultSize: { width: number; height: number };
  minSize?: { width: number; height: number };
  maxSize?: { width: number; height: number };
  acceptedFileTypes?: string[];
  category: 'system' | 'media' | 'productivity' | 'development' | 'utilities';
}

// Notification Types
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Context Menu Types
export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  onClick: () => void;
  disabled?: boolean;
  separator?: boolean;
  submenu?: ContextMenuItem[];
}

export interface ContextMenuState {
  isOpen: boolean;
  position: { x: number; y: number };
  items: ContextMenuItem[];
}

// Desktop Icon Types
export interface DesktopIcon {
  id: string;
  appId: string;
  name: string;
  icon: string;
  position: { x: number; y: number };
  type: 'app' | 'file' | 'folder';
  fileId?: string;
}

// Theme Types
export interface Theme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    accent: string;
  };
  dark: boolean;
}

// Settings Types
export interface Settings {
  theme: Theme;
  wallpaper: string;
  fontSize: number;
  animations: boolean;
  notifications: boolean;
  volume: number;
}

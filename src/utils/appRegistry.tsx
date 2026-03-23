import type { AppConfig } from '../types';
import FileExplorer from '../apps/FileExplorer/FileExplorer';
import Calculator from '../apps/Calculator/Calculator';
import Notes from '../apps/Notes/Notes';
import Terminal from '../apps/Terminal/Terminal';
import Settings from '../apps/Settings/Settings';
import TextEditor from '../apps/TextEditor/TextEditor';
import ImageViewer from '../apps/ImageViewer/ImageViewer';
import AudioPlayer from '../apps/AudioPlayer/AudioPlayer';
import VideoPlayer from '../apps/VideoPlayer/VideoPlayer';
import CodeEditor from '../apps/CodeEditor/CodeEditor';
import Calendar from '../apps/Calendar/Calendar';
import Paint from '../apps/Paint/Paint';
import Browser from '../apps/Browser/Browser';
import {
  Folder,
  Calculator as CalculatorIcon,
  FileText,
  Terminal as TerminalIcon,
  Settings as SettingsIcon,
  FileEdit,
  Image,
  Music,
  Video,
  Code,
  Calendar as CalendarIcon,
  Palette,
  Globe
} from 'lucide-react';

export const apps: Record<string, AppConfig> = {
  'file-explorer': {
    id: 'file-explorer',
    name: 'File Explorer',
    icon: Folder,
    component: FileExplorer,
    defaultSize: { width: 900, height: 600 },
    minSize: { width: 600, height: 400 },
    category: 'system',
  },
  calculator: {
    id: 'calculator',
    name: 'Calculator',
    icon: CalculatorIcon,
    component: Calculator,
    defaultSize: { width: 320, height: 480 },
    minSize: { width: 280, height: 400 },
    category: 'utilities',
  },
  notes: {
    id: 'notes',
    name: 'Notes',
    icon: FileText,
    component: Notes,
    defaultSize: { width: 700, height: 500 },
    minSize: { width: 400, height: 300 },
    category: 'productivity',
  },
  terminal: {
    id: 'terminal',
    name: 'Terminal',
    icon: TerminalIcon,
    component: Terminal,
    defaultSize: { width: 800, height: 500 },
    minSize: { width: 400, height: 300 },
    category: 'development',
  },
  settings: {
    id: 'settings',
    name: 'Settings',
    icon: SettingsIcon,
    component: Settings,
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 600, height: 400 },
    category: 'system',
  },
  'text-editor': {
    id: 'text-editor',
    name: 'Text Editor',
    icon: FileEdit,
    component: TextEditor,
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 400, height: 300 },
    acceptedFileTypes: ['text/plain', 'text/markdown'],
    category: 'productivity',
  },
  'image-viewer': {
    id: 'image-viewer',
    name: 'Image Viewer',
    icon: Image,
    component: ImageViewer,
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 400, height: 300 },
    acceptedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    category: 'media',
  },
  'audio-player': {
    id: 'audio-player',
    name: 'Audio Player',
    icon: Music,
    component: AudioPlayer,
    defaultSize: { width: 400, height: 300 },
    minSize: { width: 350, height: 250 },
    acceptedFileTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    category: 'media',
  },
  'video-player': {
    id: 'video-player',
    name: 'Video Player',
    icon: Video,
    component: VideoPlayer,
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 400, height: 300 },
    acceptedFileTypes: ['video/mp4', 'video/webm', 'video/ogg'],
    category: 'media',
  },
  'code-editor': {
    id: 'code-editor',
    name: 'Code Editor',
    icon: Code,
    component: CodeEditor,
    defaultSize: { width: 900, height: 700 },
    minSize: { width: 600, height: 400 },
    acceptedFileTypes: [
      'text/javascript',
      'text/typescript',
      'text/html',
      'text/css',
      'application/json',
    ],
    category: 'development',
  },
  calendar: {
    id: 'calendar',
    name: 'Calendar',
    icon: CalendarIcon,
    component: Calendar,
    defaultSize: { width: 900, height: 700 },
    minSize: { width: 600, height: 500 },
    category: 'productivity',
  },
  paint: {
    id: 'paint',
    name: 'Paint',
    icon: Palette,
    component: Paint,
    defaultSize: { width: 900, height: 700 },
    minSize: { width: 600, height: 500 },
    category: 'utilities',
  },
  browser: {
    id: 'browser',
    name: 'Browser',
    icon: Globe,
    component: Browser,
    defaultSize: { width: 1000, height: 700 },
    minSize: { width: 600, height: 400 },
    acceptedFileTypes: ['text/html'],
    category: 'utilities',
  },
};

export function getAppForFile(mimeType?: string): AppConfig | null {
  if (!mimeType) return null;

  for (const app of Object.values(apps)) {
    if (app.acceptedFileTypes?.includes(mimeType)) {
      return app;
    }
  }

  return null;
}

export function getAppById(id: string): AppConfig | null {
  return apps[id] || null;
}

export function getAppsByCategory(category: string): AppConfig[] {
  return Object.values(apps).filter((app) => app.category === category);
}

export function getAllApps(): AppConfig[] {
  return Object.values(apps);
}

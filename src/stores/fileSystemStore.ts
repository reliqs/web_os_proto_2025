import { create } from 'zustand';
import type { FileSystemNode, FileTreeNode } from '../types';
import * as db from '../lib/fileSystemDB';

interface FileSystemStore {
  files: FileSystemNode[];
  currentPath: string;
  selectedFiles: string[];
  isLoading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  loadFiles: () => Promise<void>;
  getFilesByParent: (parentId: string) => FileSystemNode[];
  getFileById: (id: string) => FileSystemNode | undefined;
  getFileByPath: (path: string) => FileSystemNode | undefined;
  createFile: (file: Omit<FileSystemNode, 'id' | 'createdAt' | 'modifiedAt'>) => Promise<FileSystemNode>;
  createFolder: (name: string, parentId: string) => Promise<FileSystemNode>;
  updateFile: (id: string, updates: Partial<FileSystemNode>) => Promise<void>;
  deleteFile: (id: string) => Promise<void>;
  moveFile: (id: string, newParentId: string) => Promise<void>;
  renameFile: (id: string, newName: string) => Promise<void>;
  searchFiles: (query: string) => Promise<FileSystemNode[]>;
  setCurrentPath: (path: string) => void;
  selectFile: (id: string, multi?: boolean) => void;
  clearSelection: () => void;
  buildFileTree: (parentId?: string) => FileTreeNode[];
}

export const useFileSystemStore = create<FileSystemStore>((set, get) => ({
  files: [],
  currentPath: '/',
  selectedFiles: [],
  isLoading: false,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;

    set({ isLoading: true });
    try {
      await db.initDB();
      await get().loadFiles();
      set({ initialized: true });
    } catch (error) {
      console.error('Failed to initialize file system:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  loadFiles: async () => {
    set({ isLoading: true });
    try {
      const files = await db.getAllFiles();
      set({ files });
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  getFilesByParent: (parentId) => {
    return get().files.filter((f) => f.parentId === parentId);
  },

  getFileById: (id) => {
    return get().files.find((f) => f.id === id);
  },

  getFileByPath: (path) => {
    return get().files.find((f) => f.path === path);
  },

  createFile: async (fileData) => {
    try {
      const newFile = await db.createFile(fileData);
      await get().loadFiles();
      return newFile;
    } catch (error) {
      console.error('Failed to create file:', error);
      throw error;
    }
  },

  createFolder: async (name, parentId) => {
    const parent = get().getFileById(parentId);
    if (!parent) throw new Error('Parent folder not found');

    const path = `${parent.path === '/' ? '' : parent.path}/${name}`;

    return get().createFile({
      name,
      type: 'folder',
      path,
      parentId,
      icon: '📁',
    });
  },

  updateFile: async (id, updates) => {
    try {
      await db.updateFile(id, updates);
      await get().loadFiles();
    } catch (error) {
      console.error('Failed to update file:', error);
      throw error;
    }
  },

  deleteFile: async (id) => {
    try {
      await db.deleteFile(id);
      await get().loadFiles();
      set({ selectedFiles: get().selectedFiles.filter((fid) => fid !== id) });
    } catch (error) {
      console.error('Failed to delete file:', error);
      throw error;
    }
  },

  moveFile: async (id, newParentId) => {
    try {
      await db.moveFile(id, newParentId);
      await get().loadFiles();
    } catch (error) {
      console.error('Failed to move file:', error);
      throw error;
    }
  },

  renameFile: async (id, newName) => {
    const file = get().getFileById(id);
    if (!file) throw new Error('File not found');

    const parent = file.parentId ? get().getFileById(file.parentId) : null;
    const newPath = parent
      ? `${parent.path === '/' ? '' : parent.path}/${newName}`
      : `/${newName}`;

    await get().updateFile(id, { name: newName, path: newPath });
  },

  searchFiles: async (query) => {
    return db.searchFiles(query);
  },

  setCurrentPath: (path) => {
    set({ currentPath: path });
  },

  selectFile: (id, multi = false) => {
    set((state) => ({
      selectedFiles: multi
        ? state.selectedFiles.includes(id)
          ? state.selectedFiles.filter((fid) => fid !== id)
          : [...state.selectedFiles, id]
        : [id],
    }));
  },

  clearSelection: () => {
    set({ selectedFiles: [] });
  },

  buildFileTree: (parentId = 'root') => {
    const files = get().getFilesByParent(parentId);

    return files.map((file) => ({
      ...file,
      children: file.type === 'folder' ? get().buildFileTree(file.id) : undefined,
    }));
  },
}));

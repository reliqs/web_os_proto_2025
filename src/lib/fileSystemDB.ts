import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { FileSystemNode } from '../types';

interface FileSystemDB extends DBSchema {
  files: {
    key: string;
    value: FileSystemNode;
    indexes: { 'by-parent': string; 'by-path': string };
  };
}

const DB_NAME = 'WebOSFileSystem';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<FileSystemDB> | null = null;

export async function initDB(): Promise<IDBPDatabase<FileSystemDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<FileSystemDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const fileStore = db.createObjectStore('files', { keyPath: 'id' });
      fileStore.createIndex('by-parent', 'parentId');
      fileStore.createIndex('by-path', 'path');
    },
  });

  // Initialize with root folder if empty
  const count = await dbInstance.count('files');
  if (count === 0) {
    await initializeDefaultStructure(dbInstance);
  }

  return dbInstance;
}

async function initializeDefaultStructure(db: IDBPDatabase<FileSystemDB>) {
  const now = new Date();

  const rootFolder: FileSystemNode = {
    id: 'root',
    name: 'Home',
    type: 'folder',
    path: '/',
    parentId: null,
    createdAt: now,
    modifiedAt: now,
    icon: '🏠',
  };

  const defaultFolders = [
    { id: 'documents', name: 'Documents', icon: '📄', path: '/Documents' },
    { id: 'pictures', name: 'Pictures', icon: '🖼️', path: '/Pictures' },
    { id: 'music', name: 'Music', icon: '🎵', path: '/Music' },
    { id: 'videos', name: 'Videos', icon: '🎬', path: '/Videos' },
    { id: 'downloads', name: 'Downloads', icon: '⬇️', path: '/Downloads' },
    { id: 'desktop', name: 'Desktop', icon: '🖥️', path: '/Desktop' },
  ];

  await db.add('files', rootFolder);

  for (const folder of defaultFolders) {
    await db.add('files', {
      ...folder,
      type: 'folder',
      parentId: 'root',
      createdAt: now,
      modifiedAt: now,
    });
  }

  // Add some sample files
  await db.add('files', {
    id: 'welcome-txt',
    name: 'Welcome.txt',
    type: 'file',
    path: '/Documents/Welcome.txt',
    parentId: 'documents',
    content: 'Welcome to Web OS v2!\\n\\nThis is a fully functional web-based operating system built with React, TypeScript, and modern web technologies.\\n\\nFeatures:\\n- Persistent file system\\n- Multiple applications\\n- Window management\\n- Theme customization\\n- Code Editor with Monaco\\n- Web Browser\\n- And much more!\\n\\nExplore the folders to find sample files!',
    mimeType: 'text/plain',
    size: 320,
    createdAt: now,
    modifiedAt: now,
    icon: '📝',
  });

  // Add sample HTML file on Desktop
  await db.add('files', {
    id: 'sample-html',
    name: 'index.html',
    type: 'file',
    path: '/Desktop/index.html',
    parentId: 'desktop',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Web OS</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        h1 {
            text-align: center;
            font-size: 3em;
            margin-bottom: 20px;
        }
        p {
            font-size: 1.2em;
            line-height: 1.6;
        }
        .card {
            background: rgba(255, 255, 255, 0.1);
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            backdrop-filter: blur(10px);
        }
    </style>
</head>
<body>
    <h1>🌐 Welcome to Web OS!</h1>
    <div class="card">
        <h2>About This System</h2>
        <p>This is a sample HTML page running inside the Web OS browser. You can create, edit, and view HTML files using the built-in applications.</p>
    </div>
    <div class="card">
        <h2>Try It Out</h2>
        <p>Right-click this file in File Explorer and choose "Open With" to view it in the Browser or edit it in Code Editor!</p>
    </div>
</body>
</html>`,
    mimeType: 'text/html',
    size: 1024,
    createdAt: now,
    modifiedAt: now,
    icon: '🌐',
  });

  // Add sample JavaScript file in Documents
  await db.add('files', {
    id: 'sample-js',
    name: 'app.js',
    type: 'file',
    path: '/Documents/app.js',
    parentId: 'documents',
    content: `// Sample JavaScript Application
console.log('Hello from Web OS!');

class Calculator {
    add(a, b) {
        return a + b;
    }

    subtract(a, b) {
        return a - b;
    }

    multiply(a, b) {
        return a * b;
    }

    divide(a, b) {
        if (b === 0) {
            throw new Error('Cannot divide by zero');
        }
        return a / b;
    }
}

const calc = new Calculator();
console.log('5 + 3 =', calc.add(5, 3));
console.log('10 - 4 =', calc.subtract(10, 4));
console.log('6 * 7 =', calc.multiply(6, 7));
console.log('20 / 5 =', calc.divide(20, 5));`,
    mimeType: 'text/javascript',
    size: 512,
    createdAt: now,
    modifiedAt: now,
    icon: '📜',
  });

  // Add README file on Desktop
  await db.add('files', {
    id: 'readme-md',
    name: 'README.md',
    type: 'file',
    path: '/Desktop/README.md',
    parentId: 'desktop',
    content: `# Web OS v2

A fully-featured web-based operating system built with modern technologies.

## Features

- 📁 **File System** - Persistent IndexedDB storage
- 💻 **Code Editor** - Monaco editor with syntax highlighting
- 🌐 **Web Browser** - View HTML files and browse the web
- 🎨 **Themes** - Dark and Light mode
- 📝 **Text Editor** - Simple text editing
- 🖼️ **Image Viewer** - View and manipulate images
- 🎵 **Media Players** - Audio and video playback
- ⌨️ **Terminal** - Basic shell commands
- 🗓️ **Calendar** - Schedule and organize
- 🎨 **Paint** - Drawing application

## Getting Started

1. Explore the File Explorer
2. Create new files and folders
3. Right-click files to open with different apps
4. Customize your theme in Settings

Enjoy using Web OS v2!`,
    mimeType: 'text/markdown',
    size: 640,
    createdAt: now,
    modifiedAt: now,
    icon: '📘',
  });

  // Add sample JSON config file
  await db.add('files', {
    id: 'config-json',
    name: 'config.json',
    type: 'file',
    path: '/Documents/config.json',
    parentId: 'documents',
    content: `{
  "appName": "Web OS v2",
  "version": "2.0.0",
  "theme": {
    "default": "dark",
    "available": ["dark", "light"]
  },
  "features": {
    "fileSystem": true,
    "multiWindow": true,
    "persistence": true,
    "themes": true
  },
  "defaultApps": [
    "file-explorer",
    "text-editor",
    "code-editor",
    "browser",
    "terminal"
  ]
}`,
    mimeType: 'application/json',
    size: 320,
    createdAt: now,
    modifiedAt: now,
    icon: '⚙️',
  });

  // Add sample media files (URLs pointing to files in /public/media/)
  // MUSIC FILES - Place your MP3s in /public/media/music/
  // Example: /public/media/music/song.mp3
  await db.add('files', {
    id: 'sample-audio-1',
    name: 'sample-song.mp3',
    type: 'file',
    path: '/Music/sample-song.mp3',
    parentId: 'music',
    content: '/media/music/sample-song.mp3', // URL to file in public folder
    mimeType: 'audio/mpeg',
    size: 3500000, // Approximate size in bytes
    createdAt: now,
    modifiedAt: now,
    icon: '🎵',
  });

  // VIDEO FILES - Place your MP4s in /public/media/videos/
  // Example: /public/media/videos/clip.mp4
  await db.add('files', {
    id: 'sample-video-1',
    name: 'sample-video.mp4',
    type: 'file',
    path: '/Videos/sample-video.mp4',
    parentId: 'videos',
    content: '/media/videos/sample-video.mp4', // URL to file in public folder
    mimeType: 'video/mp4',
    size: 10000000, // Approximate size in bytes
    createdAt: now,
    modifiedAt: now,
    icon: '🎬',
  });

  // IMAGE FILES - Place your images in /public/media/images/
  // Example: /public/media/images/photo.jpg
  await db.add('files', {
    id: 'sample-image-1',
    name: 'sample-photo.jpg',
    type: 'file',
    path: '/Pictures/sample-photo.jpg',
    parentId: 'pictures',
    content: '/media/images/sample-photo.jpg', // URL to file in public folder
    mimeType: 'image/jpeg',
    size: 500000, // Approximate size in bytes
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  // MUSIC FILES
  await db.add('files', {
    id: 'music-1',
    name: 'ngc_3891.mp3',
    type: 'file',
    path: '/Music/ngc_3891.mp3',
    parentId: 'music',
    content: '/media/music/ngc_3891.mp3',
    mimeType: 'audio/mpeg',
    size: 2402219,
    createdAt: now,
    modifiedAt: now,
    icon: '🎵',
  });

  // VIDEOS FILES
  await db.add('files', {
    id: 'videos-1',
    name: 'Floating Worlds Sub 02-1.mp4',
    type: 'file',
    path: '/Videos/Floating Worlds Sub 02-1.mp4',
    parentId: 'videos',
    content: '/media/videos/Floating Worlds Sub 02-1.mp4',
    mimeType: 'video/mp4',
    size: 196681961,
    createdAt: now,
    modifiedAt: now,
    icon: '🎬',
  });

  // IMAGES FILES
  await db.add('files', {
    id: 'images-1',
    name: 'IMG_5998.JPG',
    type: 'file',
    path: '/Images/IMG_5998.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_5998.JPG',
    mimeType: 'image/jpeg',
    size: 1896170,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  await db.add('files', {
    id: 'images-2',
    name: 'IMG_6003.JPG',
    type: 'file',
    path: '/Images/IMG_6003.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_6003.JPG',
    mimeType: 'image/jpeg',
    size: 2385103,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  await db.add('files', {
    id: 'images-3',
    name: 'IMG_6031.JPG',
    type: 'file',
    path: '/Images/IMG_6031.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_6031.JPG',
    mimeType: 'image/jpeg',
    size: 2470260,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  await db.add('files', {
    id: 'images-4',
    name: 'IMG_6110.JPG',
    type: 'file',
    path: '/Images/IMG_6110.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_6110.JPG',
    mimeType: 'image/jpeg',
    size: 2834786,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  await db.add('files', {
    id: 'images-5',
    name: 'IMG_6267.JPG',
    type: 'file',
    path: '/Images/IMG_6267.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_6267.JPG',
    mimeType: 'image/jpeg',
    size: 2016139,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  await db.add('files', {
    id: 'images-6',
    name: 'IMG_6273.JPG',
    type: 'file',
    path: '/Images/IMG_6273.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_6273.JPG',
    mimeType: 'image/jpeg',
    size: 2629610,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

  await db.add('files', {
    id: 'images-7',
    name: 'IMG_6339.JPG',
    type: 'file',
    path: '/Images/IMG_6339.JPG',
    parentId: 'pictures',
    content: '/media/images/IMG_6339.JPG',
    mimeType: 'image/jpeg',
    size: 1372935,
    createdAt: now,
    modifiedAt: now,
    icon: '🖼️',
  });

}

export async function getAllFiles(): Promise<FileSystemNode[]> {
  const db = await initDB();
  return db.getAll('files');
}

export async function getFileById(id: string): Promise<FileSystemNode | undefined> {
  const db = await initDB();
  return db.get('files', id);
}

export async function getFilesByParent(parentId: string): Promise<FileSystemNode[]> {
  const db = await initDB();
  return db.getAllFromIndex('files', 'by-parent', parentId);
}

export async function getFileByPath(path: string): Promise<FileSystemNode | undefined> {
  const db = await initDB();
  const files = await db.getAllFromIndex('files', 'by-path', path);
  return files[0];
}

export async function createFile(file: Omit<FileSystemNode, 'id' | 'createdAt' | 'modifiedAt'>): Promise<FileSystemNode> {
  const db = await initDB();
  const now = new Date();
  const id = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const newFile: FileSystemNode = {
    ...file,
    id,
    createdAt: now,
    modifiedAt: now,
  };

  await db.add('files', newFile);
  return newFile;
}

export async function updateFile(id: string, updates: Partial<FileSystemNode>): Promise<void> {
  const db = await initDB();
  const file = await db.get('files', id);

  if (!file) throw new Error('File not found');

  const updatedFile: FileSystemNode = {
    ...file,
    ...updates,
    modifiedAt: new Date(),
  };

  await db.put('files', updatedFile);
}

export async function deleteFile(id: string): Promise<void> {
  const db = await initDB();

  // Get all children and delete them recursively
  const children = await getFilesByParent(id);
  for (const child of children) {
    await deleteFile(child.id);
  }

  await db.delete('files', id);
}

export async function moveFile(id: string, newParentId: string): Promise<void> {
  const db = await initDB();
  const file = await db.get('files', id);

  if (!file) throw new Error('File not found');

  const parent = await db.get('files', newParentId);
  if (!parent || parent.type !== 'folder') {
    throw new Error('Invalid parent folder');
  }

  const newPath = `${parent.path === '/' ? '' : parent.path}/${file.name}`;

  await updateFile(id, {
    parentId: newParentId,
    path: newPath,
  });

  // Update paths for all children recursively
  if (file.type === 'folder') {
    await updateChildrenPaths(id, newPath);
  }
}

async function updateChildrenPaths(parentId: string, newParentPath: string): Promise<void> {
  const children = await getFilesByParent(parentId);

  for (const child of children) {
    const newPath = `${newParentPath}/${child.name}`;
    await updateFile(child.id, { path: newPath });

    if (child.type === 'folder') {
      await updateChildrenPaths(child.id, newPath);
    }
  }
}

export async function searchFiles(query: string): Promise<FileSystemNode[]> {
  const db = await initDB();
  const allFiles = await db.getAll('files');

  const lowerQuery = query.toLowerCase();
  return allFiles.filter((file) =>
    file.name.toLowerCase().includes(lowerQuery) ||
    file.path.toLowerCase().includes(lowerQuery)
  );
}

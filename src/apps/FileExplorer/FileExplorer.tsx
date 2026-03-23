import React, { useState } from 'react';
import { useFileSystemStore } from '../../stores/fileSystemStore';
import { useWindowStore } from '../../stores/windowStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { getAppForFile, getAllApps } from '../../utils/appRegistry';
import { formatFileSize, formatDate } from '../../utils/fileUtils';
import {
  ChevronRight,
  Grid3x3,
  List,
  Trash2,
  Home,
  FileText,
  FolderPlus,
  Folder,
  Image,
  Music,
  Video,
  FileCode,
  File,
} from 'lucide-react';

interface FileExplorerProps {
  onFileSelect?: (file: any) => void;
  requestingAppId?: string;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ onFileSelect, requestingAppId }) => {
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFileName, setNewFileName] = useState('');
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    file: any;
  } | null>(null);

  const getFilesByParent = useFileSystemStore((state) => state.getFilesByParent);
  const getFileById = useFileSystemStore((state) => state.getFileById);
  const createFolder = useFileSystemStore((state) => state.createFolder);
  const createFile = useFileSystemStore((state) => state.createFile);
  const deleteFile = useFileSystemStore((state) => state.deleteFile);
  const selectedFiles = useFileSystemStore((state) => state.selectedFiles);
  const selectFile = useFileSystemStore((state) => state.selectFile);
  const clearSelection = useFileSystemStore((state) => state.clearSelection);

  const openWindow = useWindowStore((state) => state.openWindow);
  const closeWindow = useWindowStore((state) => state.closeWindow);
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const windows = useWindowStore((state) => state.windows);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const currentFolder = getFileById(currentFolderId);
  const currentFiles = getFilesByParent(currentFolderId);

  // Build breadcrumb path
  const getBreadcrumbs = () => {
    const breadcrumbs: Array<{ id: string; name: string }> = [];
    let current = currentFolder;

    while (current) {
      breadcrumbs.unshift({ id: current.id, name: current.name });
      if (current.parentId) {
        current = getFileById(current.parentId);
      } else {
        break;
      }
    }

    return breadcrumbs;
  };

  const handleFileDoubleClick = (file: any) => {
    if (file.type === 'folder') {
      setCurrentFolderId(file.id);
      clearSelection();
    } else {
      // If this File Explorer was opened with a callback (file picker mode)
      if (onFileSelect && requestingAppId) {
        onFileSelect(file);

        // Close this File Explorer window
        const currentWindow = windows.find(w => w.appId === 'file-explorer');
        if (currentWindow) {
          closeWindow(currentWindow.id);
        }

        // Focus the requesting app
        const requestingWindow = windows.find(w => w.appId === requestingAppId);
        if (requestingWindow) {
          focusWindow(requestingWindow.id);
        }
      } else {
        // Normal file opening behavior
        const app = getAppForFile(file.mimeType);
        if (app) {
          const iconString = typeof app.icon === 'string' ? app.icon : app.id;
          openWindow(app.id, file.name, iconString, { file });
        } else {
          addNotification({
            title: 'No Application',
            message: `No app is associated with ${file.name}`,
            type: 'warning',
            duration: 3000,
          });
        }
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent, file: any) => {
    e.preventDefault();
    if (file.type === 'file') {
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        file,
      });
    }
  };

  const handleOpenWith = (appId: string) => {
    if (!contextMenu) return;
    const app = getAllApps().find((a) => a.id === appId);
    if (app) {
      const iconString = typeof app.icon === 'string' ? app.icon : app.id;
      openWindow(app.id, contextMenu.file.name, iconString, { file: contextMenu.file });
    }
    setContextMenu(null);
  };

  const getCompatibleApps = (file: any) => {
    const allApps = getAllApps();
    return allApps.filter((app) =>
      app.acceptedFileTypes?.includes(file.mimeType) ||
      app.id === 'text-editor' ||
      app.id === 'code-editor'
    );
  };

  const getFileIcon = (file: any, size: number = 24) => {
    if (file.type === 'folder') {
      return <Folder size={size} className="text-blue-400" />;
    }

    // Determine icon based on mime type
    if (file.mimeType?.startsWith('image/')) {
      return <Image size={size} className="text-purple-400" />;
    } else if (file.mimeType?.startsWith('audio/')) {
      return <Music size={size} className="text-green-400" />;
    } else if (file.mimeType?.startsWith('video/')) {
      return <Video size={size} className="text-red-400" />;
    } else if (file.mimeType?.includes('javascript') || file.mimeType?.includes('typescript') ||
               file.name?.endsWith('.js') || file.name?.endsWith('.ts') || file.name?.endsWith('.jsx') ||
               file.name?.endsWith('.tsx') || file.name?.endsWith('.py') || file.name?.endsWith('.java')) {
      return <FileCode size={size} className="text-yellow-400" />;
    } else if (file.mimeType?.startsWith('text/')) {
      return <FileText size={size} className="text-gray-400" />;
    }

    return <File size={size} className="text-gray-400" />;
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await createFolder(newFolderName, currentFolderId);
      setNewFolderName('');
      setShowNewFolderDialog(false);
      addNotification({
        title: 'Folder Created',
        message: `${newFolderName} has been created`,
        type: 'success',
        duration: 2000,
      });
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Failed to create folder',
        type: 'error',
        duration: 3000,
      });
    }
  };

  const handleCreateFile = async () => {
    if (!newFileName.trim()) return;

    try {
      const currentFolder = getFileById(currentFolderId);
      const path = currentFolder?.path === '/'
        ? `/${newFileName}`
        : `${currentFolder?.path}/${newFileName}`;

      // Determine MIME type from extension
      const ext = newFileName.split('.').pop()?.toLowerCase() || '';
      const mimeTypeMap: Record<string, string> = {
        txt: 'text/plain',
        js: 'text/javascript',
        jsx: 'text/javascript',
        ts: 'text/typescript',
        tsx: 'text/typescript',
        json: 'application/json',
        html: 'text/html',
        css: 'text/css',
        md: 'text/markdown',
        py: 'text/x-python',
        java: 'text/x-java',
        cpp: 'text/x-c++src',
        c: 'text/x-csrc',
        xml: 'text/xml',
      };

      await createFile({
        name: newFileName,
        type: 'file',
        path,
        parentId: currentFolderId,
        content: '',
        mimeType: mimeTypeMap[ext] || 'text/plain',
      });

      setNewFileName('');
      setShowNewFileDialog(false);
      addNotification({
        title: 'File Created',
        message: `${newFileName} has been created`,
        type: 'success',
        duration: 2000,
      });
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Failed to create file',
        type: 'error',
        duration: 3000,
      });
    }
  };

  const handleDelete = async () => {
    if (selectedFiles.length === 0) return;

    for (const fileId of selectedFiles) {
      try {
        await deleteFile(fileId);
      } catch (error) {
        console.error('Failed to delete file:', error);
      }
    }

    addNotification({
      title: 'Deleted',
      message: `${selectedFiles.length} item(s) deleted`,
      type: 'success',
      duration: 2000,
    });
  };

  return (
    <div className="flex flex-col h-full bg-theme-background">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-theme-surface border-b border-theme-border">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentFolderId('root')}
            className="p-2 hover:bg-theme-border rounded"
            title="Home"
          >
            <Home size={18} className="text-theme-text" />
          </button>
          <button
            onClick={() => setShowNewFileDialog(true)}
            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded flex items-center gap-2 text-sm"
          >
            <FileText size={16} />
            New File
          </button>
          <button
            onClick={() => setShowNewFolderDialog(true)}
            className="px-3 py-1.5 bg-theme-primary hover:bg-theme-secondary rounded flex items-center gap-2 text-sm"
          >
            <FolderPlus size={16} />
            New Folder
          </button>
          <button
            onClick={handleDelete}
            disabled={selectedFiles.length === 0}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-theme-border' : 'hover:bg-theme-border'}`}
          >
            <Grid3x3 size={18} className="text-theme-text" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded ${viewMode === 'list' ? 'bg-theme-border' : 'hover:bg-theme-border'}`}
          >
            <List size={18} className="text-theme-text" />
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 px-4 py-2 bg-gray-850 border-b border-theme-border text-sm">
        {getBreadcrumbs().map((crumb, index) => (
          <React.Fragment key={crumb.id}>
            {index > 0 && <ChevronRight size={16} className="text-theme-text-secondary" />}
            <button
              onClick={() => setCurrentFolderId(crumb.id)}
              className="text-theme-text hover:text-white hover:underline"
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* File List */}
      <div className="flex-1 overflow-auto p-4" onClick={() => setContextMenu(null)}>
        {currentFiles.length === 0 ? (
          <div className="flex items-center justify-center h-full text-theme-text-secondary">
            This folder is empty
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {currentFiles.map((file) => (
              <div
                key={file.id}
                onClick={() => selectFile(file.id)}
                onDoubleClick={() => handleFileDoubleClick(file)}
                onContextMenu={(e) => handleContextMenu(e, file)}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedFiles.includes(file.id)
                    ? 'bg-theme-primary'
                    : 'hover:bg-theme-surface'
                }`}
              >
                <div className="w-12 h-12 flex items-center justify-center">
                  {getFileIcon(file, 48)}
                </div>
                <span className="text-sm text-center text-theme-text break-all line-clamp-2">
                  {file.name}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {currentFiles.map((file) => (
              <div
                key={file.id}
                onClick={() => selectFile(file.id)}
                onDoubleClick={() => handleFileDoubleClick(file)}
                onContextMenu={(e) => handleContextMenu(e, file)}
                className={`flex items-center gap-3 px-3 py-2 rounded cursor-pointer transition-colors ${
                  selectedFiles.includes(file.id)
                    ? 'bg-theme-primary'
                    : 'hover:bg-theme-surface'
                }`}
              >
                <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                  {getFileIcon(file, 32)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-theme-text truncate">{file.name}</div>
                  <div className="text-xs text-theme-text-secondary">
                    {formatFileSize(file.size)} • {formatDate(file.modifiedAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setContextMenu(null)}
          />
          <div
            className="fixed bg-theme-surface border border-theme-border rounded-lg shadow-xl z-50 py-1 min-w-48"
            style={{
              top: contextMenu.y,
              left: contextMenu.x,
            }}
          >
            <div className="px-3 py-2 text-xs text-theme-text-secondary border-b border-theme-border">
              Open with...
            </div>
            {getCompatibleApps(contextMenu.file).map((app) => {
              const IconComponent = typeof app.icon === 'string' ? null : app.icon;
              return (
                <button
                  key={app.id}
                  onClick={() => handleOpenWith(app.id)}
                  className="w-full px-3 py-2 text-left text-sm text-theme-text hover:bg-theme-border flex items-center gap-2 transition-colors"
                >
                  <span className="text-lg">
                    {typeof app.icon === 'string' ? app.icon : IconComponent && <IconComponent size={20} />}
                  </span>
                  <span>{app.name}</span>
                </button>
              );
            })}
            {getCompatibleApps(contextMenu.file).length === 0 && (
              <div className="px-3 py-2 text-sm text-theme-text-secondary">
                No compatible apps
              </div>
            )}
          </div>
        </>
      )}

      {/* New File Dialog */}
      {showNewFileDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-theme-surface rounded-lg p-6 w-96">
            <h3 className="text-lg font-medium mb-4">Create New File</h3>
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFile()}
              placeholder="File name (e.g., script.js, note.txt)"
              className="w-full px-3 py-2 bg-theme-border border border-theme-border rounded text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setShowNewFileDialog(false);
                  setNewFileName('');
                }}
                className="px-4 py-2 bg-theme-border hover:bg-gray-600 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFile}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Folder Dialog */}
      {showNewFolderDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-theme-surface rounded-lg p-6 w-96">
            <h3 className="text-lg font-medium mb-4">Create New Folder</h3>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
              placeholder="Folder name"
              className="w-full px-3 py-2 bg-theme-border border border-theme-border rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setShowNewFolderDialog(false);
                  setNewFolderName('');
                }}
                className="px-4 py-2 bg-theme-border hover:bg-gray-600 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                className="px-4 py-2 bg-theme-primary hover:bg-theme-secondary rounded"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileExplorer;

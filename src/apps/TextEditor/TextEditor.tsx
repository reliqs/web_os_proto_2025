import React, { useState, useEffect } from 'react';
import { useFileSystemStore } from '../../stores/fileSystemStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { Save, FileText } from 'lucide-react';

interface TextEditorProps {
  file?: any;
  windowId?: string;
}

const TextEditor: React.FC<TextEditorProps> = ({ file }) => {
  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [fileName, setFileName] = useState('Untitled.txt');

  const updateFile = useFileSystemStore((state) => state.updateFile);
  const addNotification = useNotificationStore((state) => state.addNotification);

  useEffect(() => {
    if (file) {
      setFileName(file.name);
      const fileContent = file.content || '';
      const text = typeof fileContent === 'string' ? fileContent : '';
      setContent(text);
      setOriginalContent(text);
    }
  }, [file]);

  useEffect(() => {
    setHasChanges(content !== originalContent);
  }, [content, originalContent]);

  const handleSave = async () => {
    if (file) {
      try {
        await updateFile(file.id, { content });
        setOriginalContent(content);
        addNotification({
          title: 'File Saved',
          message: `${fileName} has been saved`,
          type: 'success',
          duration: 2000,
        });
      } catch (error) {
        addNotification({
          title: 'Save Failed',
          message: 'Could not save file',
          type: 'error',
          duration: 3000,
        });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div className="flex flex-col h-full bg-theme-background overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-2 md:px-4 py-2 bg-theme-surface border-b border-theme-border flex-shrink-0">
        <div className="flex items-center gap-1 md:gap-2 text-theme-text min-w-0">
          <FileText size={16} className="flex-shrink-0 md:w-4.5 md:h-4.5" />
          <span className="text-xs md:text-sm font-medium truncate">{fileName}</span>
          {hasChanges && <span className="text-xs text-yellow-500 flex-shrink-0">● </span>}
        </div>

        <button
          onClick={handleSave}
          disabled={!hasChanges || !file}
          className="px-2 md:px-3 py-1.5 bg-theme-primary hover:bg-theme-secondary disabled:bg-theme-border disabled:cursor-not-allowed rounded flex items-center gap-1 md:gap-2 text-xs md:text-sm transition-colors flex-shrink-0"
          title="Save (Ctrl+S)"
        >
          <Save size={14} className="md:w-4 md:h-4" />
          <span className="hidden sm:inline">Save</span>
        </button>
      </div>

      {/* Editor */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={file ? 'Start typing...' : 'Open a file to edit'}
        className="flex-1 p-2 md:p-4 bg-theme-background text-theme-text font-mono text-xs md:text-sm resize-none focus:outline-none"
        style={{ tabSize: 4 }}
      />

      {/* Status Bar */}
      <div className="flex items-center justify-between px-2 md:px-4 py-1.5 bg-theme-surface border-t border-theme-border text-xs text-theme-text-secondary flex-shrink-0">
        <span>
          {content.length} chars{window.innerWidth >= 640 ? 'acters' : ''}, {content.split('\n').length} lines
        </span>
        <span className="hidden sm:inline">Plain Text</span>
      </div>
    </div>
  );
};

export default TextEditor;

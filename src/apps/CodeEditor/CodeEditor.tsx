import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useFileSystemStore } from '../../stores/fileSystemStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { Save, FileCode, Settings } from 'lucide-react';

interface CodeEditorProps {
  file?: any;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ file }) => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [hasChanges, setHasChanges] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [showSettings, setShowSettings] = useState(false);
  const originalCodeRef = useRef('');

  const updateFile = useFileSystemStore((state) => state.updateFile);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const theme = useSettingsStore((state) => state.theme);

  useEffect(() => {
    if (file) {
      const content = typeof file.content === 'string' ? file.content : '';
      setCode(content);
      originalCodeRef.current = content;

      // Detect language from file extension
      const ext = file.name?.split('.').pop()?.toLowerCase();
      const langMap: Record<string, string> = {
        js: 'javascript',
        jsx: 'javascript',
        ts: 'typescript',
        tsx: 'typescript',
        py: 'python',
        java: 'java',
        cpp: 'cpp',
        c: 'c',
        cs: 'csharp',
        html: 'html',
        css: 'css',
        scss: 'scss',
        json: 'json',
        xml: 'xml',
        md: 'markdown',
        sql: 'sql',
        sh: 'shell',
        go: 'go',
        rs: 'rust',
        rb: 'ruby',
        php: 'php',
      };
      setLanguage(langMap[ext] || 'plaintext');
    } else {
      setCode('// Welcome to Code Editor\n// Open a file to start editing\n');
      originalCodeRef.current = '';
      setLanguage('javascript');
    }
  }, [file]);

  useEffect(() => {
    setHasChanges(code !== originalCodeRef.current);
  }, [code]);

  const handleSave = async () => {
    if (file && hasChanges) {
      try {
        await updateFile(file.id, { content: code });
        originalCodeRef.current = code;
        setHasChanges(false);
        addNotification({
          title: 'File Saved',
          message: `${file.name} has been saved`,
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

  const handleEditorChange = (value: string | undefined) => {
    setCode(value || '');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div className="flex flex-col h-full bg-theme-background overflow-hidden" onKeyDown={handleKeyDown}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-2 md:px-4 py-2 bg-theme-surface border-b border-theme-border flex-shrink-0">
        <div className="flex items-center gap-1 md:gap-3 min-w-0">
          <FileCode size={16} className="text-theme-text-secondary flex-shrink-0 md:w-4.5 md:h-4.5" />
          <span className="text-xs md:text-sm font-medium text-theme-text truncate">
            {file?.name || 'Untitled'}
          </span>
          {hasChanges && <span className="text-xs text-yellow-500 flex-shrink-0">●</span>}
          <div className="h-4 w-px bg-theme-border mx-1 md:mx-2 hidden sm:block"></div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-1.5 md:px-2 py-1 text-xs bg-theme-background border border-theme-border rounded text-theme-text focus:outline-none focus:ring-2 focus:ring-theme-primary hidden sm:block"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="c">C</option>
            <option value="csharp">C#</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="scss">SCSS</option>
            <option value="json">JSON</option>
            <option value="xml">XML</option>
            <option value="markdown">Markdown</option>
            <option value="sql">SQL</option>
            <option value="shell">Shell</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="ruby">Ruby</option>
            <option value="php">PHP</option>
            <option value="plaintext">Plain Text</option>
          </select>
        </div>

        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors"
            title="Editor Settings"
          >
            <Settings size={14} className="text-theme-text-secondary md:w-4 md:h-4" />
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges || !file}
            className="px-2 md:px-3 py-1.5 bg-theme-primary hover:bg-theme-accent disabled:bg-theme-border disabled:cursor-not-allowed rounded flex items-center gap-1 md:gap-2 text-xs md:text-sm text-white transition-colors"
            title="Save (Ctrl+S)"
          >
            <Save size={14} className="md:w-4 md:h-4" />
            <span className="hidden sm:inline">Save</span>
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="px-2 md:px-4 py-2 bg-theme-surface border-b border-theme-border flex items-center gap-2 md:gap-4 flex-shrink-0">
          <label className="flex items-center gap-2 text-xs md:text-sm text-theme-text">
            Font Size:
            <input
              type="number"
              min="8"
              max="32"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value) || 14)}
              className="w-12 md:w-16 px-1.5 md:px-2 py-1 text-xs md:text-sm bg-theme-background border border-theme-border rounded text-theme-text focus:outline-none focus:ring-2 focus:ring-theme-primary"
            />
          </label>
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 min-h-0">
        {file ? (
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={handleEditorChange}
            theme={theme.dark ? 'vs-dark' : 'light'}
            options={{
              fontSize,
              minimap: { enabled: window.innerWidth >= 768 },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on',
              lineNumbers: 'on',
              renderWhitespace: 'selection',
              bracketPairColorization: { enabled: true },
              guides: {
                indentation: true,
                bracketPairs: true,
              },
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-theme-text-secondary px-4">
            <div className="text-center">
              <FileCode size={48} className="mx-auto mb-4 opacity-50 md:w-16 md:h-16" />
              <p className="text-sm md:text-base">No file opened</p>
              <p className="text-xs md:text-sm mt-2">Open a code file from File Explorer</p>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      {file && (
        <div className="px-2 md:px-4 py-1.5 bg-theme-surface border-t border-theme-border flex items-center justify-between text-xs text-theme-text-secondary flex-shrink-0 overflow-hidden">
          <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
            <span className="hidden sm:inline">Language: {language}</span>
            <span className="sm:hidden">{language}</span>
            <span className="hidden md:inline">Lines: {code.split('\n').length}</span>
            <span className="md:hidden">L:{code.split('\n').length}</span>
            <span className="hidden lg:inline">Characters: {code.length}</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <span className="hidden md:inline">Font Size: {fontSize}px</span>
            <span className="hidden lg:inline">Encoding: UTF-8</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeEditor;

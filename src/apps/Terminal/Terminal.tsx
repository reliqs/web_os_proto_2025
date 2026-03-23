import React, { useState, useEffect, useRef } from 'react';
import { useFileSystemStore } from '../../stores/fileSystemStore';

interface TerminalLine {
  type: 'input' | 'output' | 'error';
  content: string;
}

const Terminal: React.FC = () => {
  const [history, setHistory] = useState<TerminalLine[]>([
    { type: 'output', content: 'Web OS Terminal v1.0' },
    { type: 'output', content: 'Type "help" for available commands' },
    { type: 'output', content: '' },
  ]);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentPath, setCurrentPath] = useState('/');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const files = useFileSystemStore((state) => state.files);

  useEffect(() => {
    // Scroll to bottom when history updates
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [history]);

  const getCurrentDirectory = () => {
    const pathParts = currentPath.split('/').filter(Boolean);
    if (pathParts.length === 0) {
      return files.find((f) => f.path === '/' && f.type === 'folder');
    }
    return files.find((f) => f.path === currentPath && f.type === 'folder');
  };

  const resolvePath = (path: string): string => {
    if (path.startsWith('/')) {
      return path;
    }

    if (path === '.') {
      return currentPath;
    }

    if (path === '..') {
      const parts = currentPath.split('/').filter(Boolean);
      parts.pop();
      return parts.length > 0 ? '/' + parts.join('/') : '/';
    }

    if (currentPath === '/') {
      return '/' + path;
    }

    return currentPath + '/' + path;
  };

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    // Add to history
    setHistory((prev) => [...prev, { type: 'input', content: `$ ${trimmed}` }]);
    setCommandHistory((prev) => [...prev, trimmed]);

    const [command, ...args] = trimmed.split(' ');

    switch (command.toLowerCase()) {
      case 'help':
        setHistory((prev) => [
          ...prev,
          { type: 'output', content: 'Available commands:' },
          { type: 'output', content: '  help         - Show this help message' },
          { type: 'output', content: '  clear        - Clear the terminal' },
          { type: 'output', content: '  ls           - List files and folders' },
          { type: 'output', content: '  pwd          - Print working directory' },
          { type: 'output', content: '  cd [path]    - Change directory' },
          { type: 'output', content: '  cat [file]   - Display file contents' },
          { type: 'output', content: '  echo [text]  - Print text to terminal' },
          { type: 'output', content: '  date         - Display current date and time' },
          { type: 'output', content: '  whoami       - Display current user' },
          { type: 'output', content: '' },
        ]);
        break;

      case 'clear':
        setHistory([]);
        break;

      case 'ls':
        const currentDir = getCurrentDirectory();
        if (!currentDir) {
          setHistory((prev) => [
            ...prev,
            { type: 'error', content: 'Error: Current directory not found' },
            { type: 'output', content: '' },
          ]);
          break;
        }

        const items = files.filter((f) => f.parentId === currentDir.id);
        if (items.length === 0) {
          setHistory((prev) => [
            ...prev,
            { type: 'output', content: '(empty directory)' },
            { type: 'output', content: '' },
          ]);
        } else {
          const folders = items.filter((f: any) => f.type === 'folder').map((f: any) => f.name + '/');
          const filesList = items.filter((f: any) => f.type === 'file').map((f: any) => f.name);
          const allItems = [...folders, ...filesList];

          setHistory((prev) => [
            ...prev,
            { type: 'output', content: allItems.join('  ') },
            { type: 'output', content: '' },
          ]);
        }
        break;

      case 'pwd':
        setHistory((prev) => [
          ...prev,
          { type: 'output', content: currentPath },
          { type: 'output', content: '' },
        ]);
        break;

      case 'cd':
        if (args.length === 0) {
          setCurrentPath('/');
          setHistory((prev) => [...prev, { type: 'output', content: '' }]);
        } else {
          const targetPath = resolvePath(args[0]);
          const targetDir = files.find((f) => f.path === targetPath && f.type === 'folder');

          if (targetDir) {
            setCurrentPath(targetPath);
            setHistory((prev) => [...prev, { type: 'output', content: '' }]);
          } else {
            setHistory((prev) => [
              ...prev,
              { type: 'error', content: `cd: ${args[0]}: No such directory` },
              { type: 'output', content: '' },
            ]);
          }
        }
        break;

      case 'cat':
        if (args.length === 0) {
          setHistory((prev) => [
            ...prev,
            { type: 'error', content: 'cat: missing file operand' },
            { type: 'output', content: '' },
          ]);
        } else {
          const filePath = resolvePath(args[0]);
          const file = files.find((f) => f.path === filePath && f.type === 'file');

          if (file) {
            const content = typeof file.content === 'string' ? file.content : '(binary file)';
            setHistory((prev) => [
              ...prev,
              { type: 'output', content },
              { type: 'output', content: '' },
            ]);
          } else {
            setHistory((prev) => [
              ...prev,
              { type: 'error', content: `cat: ${args[0]}: No such file` },
              { type: 'output', content: '' },
            ]);
          }
        }
        break;

      case 'echo':
        setHistory((prev) => [
          ...prev,
          { type: 'output', content: args.join(' ') },
          { type: 'output', content: '' },
        ]);
        break;

      case 'date':
        setHistory((prev) => [
          ...prev,
          { type: 'output', content: new Date().toString() },
          { type: 'output', content: '' },
        ]);
        break;

      case 'whoami':
        setHistory((prev) => [
          ...prev,
          { type: 'output', content: 'guest' },
          { type: 'output', content: '' },
        ]);
        break;

      default:
        setHistory((prev) => [
          ...prev,
          { type: 'error', content: `Command not found: ${command}` },
          { type: 'output', content: 'Type "help" for available commands' },
          { type: 'output', content: '' },
        ]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput('');
    setHistoryIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    }
  };

  return (
    <div
      className="h-full bg-black text-green-400 font-mono text-xs md:text-sm p-2 md:p-4 overflow-hidden flex flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      <div ref={containerRef} className="flex-1 overflow-y-auto mb-2">
        {history.map((line, i) => (
          <div
            key={i}
            className={`whitespace-pre-wrap break-words ${
              line.type === 'input'
                ? 'text-green-300'
                : line.type === 'error'
                ? 'text-red-400'
                : 'text-green-400'
            }`}
          >
            {line.content}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-1 md:gap-2">
        <span className="text-green-300">$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent outline-none text-green-400 caret-green-400"
          spellCheck={false}
        />
      </form>
    </div>
  );
};

export default Terminal;

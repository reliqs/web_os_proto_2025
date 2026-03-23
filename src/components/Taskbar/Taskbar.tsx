import React from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { Menu, Volume2, Wifi, Battery } from 'lucide-react';
import { format } from 'date-fns';

interface TaskbarProps {
  onStartMenuToggle: () => void;
  isStartMenuOpen: boolean;
}

const Taskbar: React.FC<TaskbarProps> = ({ onStartMenuToggle, isStartMenuOpen }) => {
  const windows = useWindowStore((state) => state.windows);
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow);
  const volume = useSettingsStore((state) => state.volume);
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleWindowClick = (windowId: string, isMinimized: boolean, isFocused: boolean) => {
    if (isMinimized || !isFocused) {
      focusWindow(windowId);
    } else {
      minimizeWindow(windowId);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 bg-theme-surface/95 backdrop-blur-lg border-t border-theme-border flex items-center px-2 gap-2 z-50">
      {/* Start Button */}
      <button
        onClick={onStartMenuToggle}
        className={`flex items-center gap-2 px-4 py-2 rounded transition-colors ${
          isStartMenuOpen ? 'bg-theme-primary' : 'hover:bg-theme-surface'
        }`}
      >
        <Menu size={20} className="text-theme-text" />
        <span className="text-theme-text font-medium hidden sm:inline">Start</span>
      </button>

      {/* Window Buttons */}
      <div className="flex-1 flex items-center gap-1 overflow-x-auto">
        {windows.map((window) => (
          <button
            key={window.id}
            onClick={() => handleWindowClick(window.id, window.isMinimized, window.isFocused)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors min-w-0 ${
              window.isFocused && !window.isMinimized
                ? 'bg-theme-primary'
                : 'bg-theme-surface hover:bg-theme-border'
            }`}
            title={window.title}
          >
            <span className="text-lg flex-shrink-0">{window.icon}</span>
            <span className="text-sm text-theme-text truncate max-w-[150px] hidden sm:inline">
              {window.title}
            </span>
          </button>
        ))}
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-3 px-3">
        <button className="hover:bg-theme-border p-1.5 rounded" title={`Volume: ${volume}%`}>
          <Volume2 size={18} className="text-theme-text-secondary" />
        </button>
        <button className="hover:bg-theme-border p-1.5 rounded" title="Connected">
          <Wifi size={18} className="text-theme-text-secondary" />
        </button>
        <button className="hover:bg-theme-border p-1.5 rounded" title="Battery: 100%">
          <Battery size={18} className="text-theme-text-secondary" />
        </button>
        <div className="text-sm text-theme-text-secondary ml-2 hidden sm:block">
          {format(currentTime, 'HH:mm')}
        </div>
      </div>
    </div>
  );
};

export default Taskbar;

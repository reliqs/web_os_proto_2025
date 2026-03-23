import React from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { getAppById } from '../../utils/appRegistry';
import { Grid3x3 } from 'lucide-react';
import { format } from 'date-fns';

interface DockProps {
  onAppsMenuToggle: () => void;
  isAppsMenuOpen: boolean;
}

const Dock: React.FC<DockProps> = ({ onAppsMenuToggle, isAppsMenuOpen }) => {
  const windows = useWindowStore((state) => state.windows);
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow);
  const dockPosition = useSettingsStore((state) => state.dockPosition);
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

  const renderIcon = (icon: string | React.ComponentType<any>, size: number = 24) => {
    if (typeof icon === 'string') {
      return <span className="text-2xl">{icon}</span>;
    }
    const IconComponent = icon;
    return <IconComponent size={size} />;
  };

  const dockClasses = {
    bottom: 'bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 flex-row',
    top: 'top-2 md:top-4 left-1/2 -translate-x-1/2 flex-row',
    left: 'left-2 md:left-4 top-1/2 -translate-y-1/2 flex-col',
    right: 'right-2 md:right-4 top-1/2 -translate-y-1/2 flex-col',
  };

  const isVertical = dockPosition === 'left' || dockPosition === 'right';
  const isMobile = window.innerWidth < 768;

  return (
    <>
      {/* Dock Container */}
      <div className={`fixed ${dockClasses[dockPosition]} z-50 max-w-[calc(100vw-16px)]`}>
        <div
          className={`flex ${isVertical ? 'flex-col' : 'flex-row'} items-center gap-1 md:gap-2 p-2 md:p-3 bg-theme-surface/40 backdrop-blur-2xl rounded-2xl shadow-2xl overflow-x-auto`}
        >
          {/* Apps Button */}
          <button
            onClick={onAppsMenuToggle}
            className={`group relative p-2 md:p-3 rounded-xl transition-all duration-200 ${
              isAppsMenuOpen
                ? 'bg-white/10 scale-110'
                : 'hover:bg-white/10 hover:scale-110'
            }`}
            title="Apps"
          >
            <Grid3x3 size={isMobile ? 24 : 28} className={isAppsMenuOpen ? 'text-theme-primary' : 'text-theme-text'} />
            {isAppsMenuOpen && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-theme-primary rounded-full" />
            )}
          </button>

          {/* Separator */}
          {windows.length > 0 && (
            <div
              className={`${
                isVertical ? 'w-8 h-px' : 'h-8 w-px'
              } bg-white/20 mx-1`}
            />
          )}

          {/* Open Windows */}
          {windows.map((window) => {
            const app = getAppById(window.appId);
            if (!app) return null;

            return (
              <button
                key={window.id}
                onClick={() => handleWindowClick(window.id, window.isMinimized, window.isFocused)}
                className={`group relative p-2 md:p-3 rounded-xl transition-all duration-200 ${
                  window.isFocused && !window.isMinimized
                    ? 'bg-white/20 scale-110'
                    : 'hover:bg-white/10 hover:scale-110'
                }`}
                title={window.title}
              >
                <div className="text-theme-text">
                  {renderIcon(app.icon, isMobile ? 24 : 28)}
                </div>

                {/* Active Indicator */}
                {!window.isMinimized && (
                  <div className={`absolute ${
                    isVertical
                      ? '-right-1 top-1/2 -translate-y-1/2 h-1 w-1'
                      : '-bottom-1 left-1/2 -translate-x-1/2 w-1 h-1'
                  } ${
                    window.isFocused ? 'bg-theme-primary' : 'bg-theme-text-secondary'
                  } rounded-full`} />
                )}

                {/* Tooltip */}
                <div
                  className={`absolute ${
                    dockPosition === 'bottom'
                      ? 'bottom-full mb-2'
                      : dockPosition === 'top'
                      ? 'top-full mt-2'
                      : dockPosition === 'left'
                      ? 'left-full ml-2'
                      : 'right-full mr-2'
                  } px-3 py-1.5 bg-theme-surface/90 backdrop-blur-xl text-theme-text text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}
                >
                  {window.title}
                </div>
              </button>
            );
          })}

          {/* Clock (only on bottom/top) */}
          {!isVertical && windows.length > 0 && (
            <>
              <div className="h-8 w-px bg-white/10 mx-1" />
              <div className="text-sm text-theme-text px-2 font-medium tabular-nums">
                {format(currentTime, 'HH:mm')}
              </div>
            </>
          )}
          {!isVertical && windows.length === 0 && (
            <div className="text-sm text-theme-text px-2 font-medium tabular-nums">
              {format(currentTime, 'HH:mm')}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Dock;

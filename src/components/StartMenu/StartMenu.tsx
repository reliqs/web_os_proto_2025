import React, { useState } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { getAllApps } from '../../utils/appRegistry';
import { Search } from 'lucide-react';

interface StartMenuProps {
  onClose: () => void;
}

const StartMenu: React.FC<StartMenuProps> = ({ onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const openWindow = useWindowStore((state) => state.openWindow);

  const apps = getAllApps();
  const categories = ['system', 'productivity', 'media', 'development', 'utilities'];

  const filteredApps = apps.filter((app) =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAppClick = (appId: string, appName: string, appIcon: string | React.ComponentType<any>) => {
    // Convert icon to string identifier for storage
    const iconString = typeof appIcon === 'string' ? appIcon : appId;
    openWindow(appId, appName, iconString);
    onClose();
  };

  const renderIcon = (icon: string | React.ComponentType<any>, size: number = 32) => {
    if (typeof icon === 'string') {
      return <span className="text-3xl">{icon}</span>;
    }
    const IconComponent = icon;
    return <IconComponent size={size} className="text-theme-text" />;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      {/* Menu */}
      <div className="fixed bottom-16 md:bottom-24 left-1/2 -translate-x-1/2 w-[calc(100vw-16px)] md:w-[600px] max-h-[70vh] md:max-h-[500px] bg-theme-surface/40 backdrop-blur-2xl rounded-2xl shadow-2xl z-50 overflow-hidden">
        {/* Search */}
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-secondary" />
            <input
              type="text"
              placeholder="Search apps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-theme-background/50 backdrop-blur-xl rounded-xl text-theme-text placeholder-theme-text-secondary focus:outline-none focus:ring-2 focus:ring-theme-primary/30"
            />
          </div>
        </div>

        {/* Apps Grid */}
        <div className="p-3 md:p-4 overflow-y-auto max-h-[calc(70vh-120px)] md:max-h-[420px]">
          {searchQuery ? (
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
              {filteredApps.map((app) => (
                <button
                  key={app.id}
                  onClick={() => handleAppClick(app.id, app.name, app.icon)}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-white/5 transition-all duration-200 hover:scale-105"
                >
                  <div className="w-12 h-12 flex items-center justify-center">
                    {renderIcon(app.icon)}
                  </div>
                  <span className="text-xs text-theme-text text-center leading-tight">{app.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {categories.map((category) => {
                const categoryApps = apps.filter((app) => app.category === category);
                if (categoryApps.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 className="text-sm font-semibold text-theme-text-secondary mb-3 capitalize">
                      {category}
                    </h3>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
                      {categoryApps.map((app) => (
                        <button
                          key={app.id}
                          onClick={() => handleAppClick(app.id, app.name, app.icon)}
                          className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-white/5 transition-all duration-200 hover:scale-105"
                        >
                          <div className="w-12 h-12 flex items-center justify-center">
                            {renderIcon(app.icon)}
                          </div>
                          <span className="text-xs text-theme-text text-center leading-tight">{app.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default StartMenu;

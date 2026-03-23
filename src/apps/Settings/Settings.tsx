import React, { useState } from 'react';
import { useSettingsStore, themes } from '../../stores/settingsStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { Palette, Image, Sun, Moon, Check } from 'lucide-react';

const Settings: React.FC = () => {
  const theme = useSettingsStore((state) => state.theme);
  const wallpaper = useSettingsStore((state) => state.wallpaper);
  const animations = useSettingsStore((state) => state.animations);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setWallpaper = useSettingsStore((state) => state.setWallpaper);
  const setAnimations = useSettingsStore((state) => state.setAnimations);

  const addNotification = useNotificationStore((state) => state.addNotification);

  const [customWallpaper, setCustomWallpaper] = useState(wallpaper);

  const wallpaperPresets = [
    { name: 'Space', url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920&q=80' },
    { name: 'Mountains', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80' },
    { name: 'Ocean', url: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1920&q=80' },
    { name: 'Forest', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&q=80' },
    { name: 'City', url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920&q=80' },
    { name: 'Abstract', url: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920&q=80' },
  ];

  const handleThemeChange = (themeId: string) => {
    setTheme(themes[themeId as keyof typeof themes]);
    addNotification({
      title: 'Theme Changed',
      message: `Switched to ${themes[themeId as keyof typeof themes].name} theme`,
      type: 'success',
      duration: 2000,
    });
  };

  const handleWallpaperChange = (url: string) => {
    setWallpaper(url);
    setCustomWallpaper(url);
    addNotification({
      title: 'Wallpaper Changed',
      message: 'Desktop wallpaper updated',
      type: 'success',
      duration: 2000,
    });
  };

  const handleCustomWallpaper = () => {
    if (customWallpaper && customWallpaper !== wallpaper) {
      handleWallpaperChange(customWallpaper);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-theme-background text-theme-text">
      <div className="max-w-4xl mx-auto p-3 md:p-6">
        <h1 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Settings</h1>

        {/* Theme Settings */}
        <section className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 mb-3 md:mb-4">
            <Palette size={18} className="text-blue-500 md:w-5 md:h-5" />
            <h2 className="text-lg md:text-xl font-semibold">Theme</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
            {Object.entries(themes).map(([themeId, themeData]) => (
              <button
                key={themeId}
                onClick={() => handleThemeChange(themeId)}
                className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                  theme.id === themeId
                    ? 'border-blue-500 bg-theme-surface ring-2 ring-blue-500/50'
                    : 'border-theme-border bg-theme-surface hover:border-theme-border'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 md:gap-2">
                    {themeData.dark ? <Moon size={14} className="md:w-4.5 md:h-4.5" /> : <Sun size={14} className="md:w-4.5 md:h-4.5" />}
                    <span className="font-medium text-xs md:text-sm">{themeData.name}</span>
                  </div>
                  {theme.id === themeId && <Check size={14} className="text-blue-500 md:w-4.5 md:h-4.5" />}
                </div>
                <div className="grid grid-cols-4 gap-1 h-8 md:h-10 rounded overflow-hidden">
                  <div style={{ backgroundColor: themeData.colors.background }}></div>
                  <div style={{ backgroundColor: themeData.colors.surface }}></div>
                  <div style={{ backgroundColor: themeData.colors.primary }}></div>
                  <div style={{ backgroundColor: themeData.colors.accent }}></div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Wallpaper Settings */}
        <section className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 mb-3 md:mb-4">
            <Image size={18} className="text-green-500 md:w-5 md:h-5" />
            <h2 className="text-lg md:text-xl font-semibold">Wallpaper</h2>
          </div>

          <div className="mb-3 md:mb-4">
            <label className="block text-xs md:text-sm font-medium mb-2">Custom URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customWallpaper}
                onChange={(e) => setCustomWallpaper(e.target.value)}
                placeholder="Enter image URL..."
                className="flex-1 px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm bg-theme-surface border border-theme-border rounded text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleCustomWallpaper}
                disabled={!customWallpaper || customWallpaper === wallpaper}
                className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm bg-theme-primary hover:bg-theme-secondary disabled:bg-theme-border disabled:cursor-not-allowed rounded transition-colors"
              >
                Apply
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
            {wallpaperPresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handleWallpaperChange(preset.url)}
                className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                  wallpaper === preset.url
                    ? 'border-blue-500 ring-2 ring-blue-500'
                    : 'border-theme-border hover:border-theme-border'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1.5 md:p-2">
                  <span className="text-xs md:text-sm font-medium text-white">{preset.name}</span>
                </div>
                {wallpaper === preset.url && (
                  <div className="absolute top-1.5 md:top-2 right-1.5 md:right-2 bg-blue-500 rounded-full p-0.5 md:p-1">
                    <Check size={12} className="text-white md:w-4 md:h-4" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Other Settings */}
        <section>
          <h2 className="text-lg md:text-xl font-semibold mb-3 md:mb-4">Preferences</h2>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-2.5 md:p-3 bg-theme-surface rounded-lg cursor-pointer hover:bg-gray-750">
              <span className="text-sm md:text-base">Enable Animations</span>
              <input
                type="checkbox"
                checked={animations}
                onChange={(e) => {
                  setAnimations(e.target.checked);
                  addNotification({
                    title: 'Settings Updated',
                    message: `Animations ${e.target.checked ? 'enabled' : 'disabled'}`,
                    type: 'info',
                    duration: 2000,
                  });
                }}
                className="w-4 md:w-5 h-4 md:h-5 rounded"
              />
            </label>
          </div>
        </section>

        {/* System */}
        <section className="mt-6 md:mt-8">
          <h2 className="text-lg md:text-xl font-semibold mb-3 md:mb-4">System</h2>
          <div className="space-y-3">
            <button
              onClick={() => {
                if (confirm('This will reset the file system to default files. All your created files will be deleted. Continue?')) {
                  // Delete the IndexedDB database
                  indexedDB.deleteDatabase('WebOSFileSystem');
                  addNotification({
                    title: 'Database Reset',
                    message: 'Refreshing in 2 seconds...',
                    type: 'info',
                    duration: 2000,
                  });
                  setTimeout(() => {
                    window.location.reload();
                  }, 2000);
                }
              }}
              className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm bg-yellow-600 hover:bg-yellow-700 rounded transition-colors"
            >
              Reset File System
            </button>
            <p className="text-xs text-theme-text-secondary">
              This will delete all files and restore default files. Use this after adding new media files to the codebase.
            </p>
          </div>
        </section>

        {/* Info */}
        <section className="mt-6 md:mt-8 p-3 md:p-4 bg-theme-surface rounded-lg border border-theme-border">
          <h3 className="font-semibold mb-2 text-sm md:text-base">About</h3>
          <p className="text-xs md:text-sm text-theme-text-secondary">Web OS v2</p>
          <p className="text-xs md:text-sm text-theme-text-secondary">Built with React, TypeScript, and Tailwind CSS</p>
          <p className="text-xs md:text-sm text-theme-text-secondary mt-2">Settings are automatically saved</p>
        </section>
      </div>
    </div>
  );
};

export default Settings;

import React, { useEffect, useCallback, useState } from 'react';
import { useWindowStore } from '../../stores/windowStore';
import { useFileSystemStore } from '../../stores/fileSystemStore';
import { useSettingsStore } from '../../stores/settingsStore';
import Window from '../Window/Window';
import Dock from '../Dock/Dock';
import StartMenu from '../StartMenu/StartMenu';
import { getMimeTypeFromExtension, getFileExtension } from '../../utils/fileUtils';

const Desktop: React.FC = () => {
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);
  const windows = useWindowStore((state) => state.windows);
  const initialize = useFileSystemStore((state) => state.initialize);
  const wallpaper = useSettingsStore((state) => state.wallpaper);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleFileDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const files = Array.from(e.dataTransfer.files);
      const createFile = useFileSystemStore.getState().createFile;

      for (const file of files) {
        try {
          const content = await file.arrayBuffer();
          const blob = new Blob([content], { type: file.type });
          const extension = getFileExtension(file.name);
          const mimeType = file.type || getMimeTypeFromExtension(extension);

          await createFile({
            name: file.name,
            type: 'file',
            path: `/Desktop/${file.name}`,
            parentId: 'desktop',
            content: blob,
            size: file.size,
            mimeType,
          });
        } catch (error) {
          console.error('Failed to upload file:', error);
        }
      }
    },
    []
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        backgroundImage: `url(${wallpaper})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      onDrop={handleFileDrop}
      onDragOver={handleDragOver}
    >
      {/* Semi-transparent overlay */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Windows */}
      <div className="relative z-10">
        {windows.map((window) => (
          <Window key={window.id} id={window.id} />
        ))}
      </div>

      {/* Apps Menu */}
      {isAppsMenuOpen && (
        <StartMenu onClose={() => setIsAppsMenuOpen(false)} />
      )}

      {/* Dock */}
      <Dock
        onAppsMenuToggle={() => setIsAppsMenuOpen(!isAppsMenuOpen)}
        isAppsMenuOpen={isAppsMenuOpen}
      />
    </div>
  );
};

export default Desktop;

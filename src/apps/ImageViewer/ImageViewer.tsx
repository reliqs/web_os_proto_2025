import React, { useState, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCw, Download, Maximize2, Minimize2, Image, FolderOpen } from 'lucide-react';
import { useWindowStore } from '../../stores/windowStore';

interface ImageViewerProps {
  file?: any;
}

const ImageViewer: React.FC<ImageViewerProps> = ({ file }) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [fitToWindow, setFitToWindow] = useState(true);
  const [selectedFile, setSelectedFile] = useState<any>(file);

  const openWindow = useWindowStore((state) => state.openWindow);

  const handleFileSelect = (selectedFile: any) => {
    setSelectedFile(selectedFile);
  };

  const openFileExplorer = () => {
    openWindow('file-explorer', 'File Explorer', 'file-explorer', {
      onFileSelect: handleFileSelect,
      requestingAppId: 'image-viewer',
    });
  };

  useEffect(() => {
    const currentFile = selectedFile || file;
    if (currentFile?.content) {
      // Handle blob content
      if (currentFile.content instanceof Blob) {
        const url = URL.createObjectURL(currentFile.content);
        setImageUrl(url);
        return () => URL.revokeObjectURL(url);
      }
      // Handle base64 or URL string
      else if (typeof currentFile.content === 'string') {
        setImageUrl(currentFile.content);
      }
    } else {
      setImageUrl('');
    }
  }, [file, selectedFile]);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 25, 500));
    setFitToWindow(false);
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 25, 25));
    setFitToWindow(false);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleFitToggle = () => {
    setFitToWindow(!fitToWindow);
    if (!fitToWindow) {
      setZoom(100);
    }
  };

  const handleDownload = () => {
    if (imageUrl && file?.name) {
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleReset = () => {
    setZoom(100);
    setRotation(0);
    setFitToWindow(true);
  };

  return (
    <div className="flex flex-col h-full bg-theme-background overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-2 md:px-4 py-2 bg-theme-surface border-b border-theme-border flex-shrink-0">
        <div className="flex items-center gap-1 md:gap-2 min-w-0">
          <span className="text-xs md:text-sm text-theme-text truncate">{file?.name || 'No image'}</span>
          {!fitToWindow && (
            <span className="text-xs text-theme-text-secondary flex-shrink-0">({zoom}%)</span>
          )}
        </div>

        <div className="flex items-center gap-0.5 md:gap-1 flex-shrink-0">
          <button
            onClick={handleZoomOut}
            disabled={!imageUrl}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom Out"
          >
            <ZoomOut size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>

          <button
            onClick={handleZoomIn}
            disabled={!imageUrl}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom In"
          >
            <ZoomIn size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>

          <div className="w-px h-6 bg-theme-border mx-0.5 md:mx-1 hidden sm:block"></div>

          <button
            onClick={handleRotate}
            disabled={!imageUrl}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Rotate"
          >
            <RotateCw size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>

          <button
            onClick={handleFitToggle}
            disabled={!imageUrl}
            className={`p-1.5 md:p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              fitToWindow ? 'bg-theme-primary hover:bg-theme-secondary' : 'hover:bg-theme-border'
            }`}
            title={fitToWindow ? 'Actual Size' : 'Fit to Window'}
          >
            {fitToWindow ? (
              <Maximize2 size={16} className="text-white md:w-4.5 md:h-4.5" />
            ) : (
              <Minimize2 size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
            )}
          </button>

          <div className="w-px h-6 bg-theme-border mx-0.5 md:mx-1 hidden sm:block"></div>

          <button
            onClick={handleReset}
            disabled={!imageUrl}
            className="px-2 md:px-3 py-1.5 text-xs md:text-sm hover:bg-theme-border rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-theme-text hidden sm:inline-flex"
            title="Reset View"
          >
            Reset
          </button>

          <button
            onClick={handleDownload}
            disabled={!imageUrl}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Download"
          >
            <Download size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>
        </div>
      </div>

      {/* Image Display */}
      <div className="flex-1 flex items-center justify-center overflow-auto bg-gray-950 p-2 md:p-4">
        {imageUrl ? (
          <div
            className="transition-transform duration-200"
            style={{
              transform: `rotate(${rotation}deg)`,
            }}
          >
            <img
              src={imageUrl}
              alt={file?.name || 'Image'}
              className="max-w-full max-h-full object-contain"
              style={{
                width: fitToWindow ? '100%' : 'auto',
                height: fitToWindow ? '100%' : 'auto',
                transform: fitToWindow ? 'none' : `scale(${zoom / 100})`,
                transition: 'transform 0.2s',
              }}
            />
          </div>
        ) : (
          <div className="text-center text-theme-text-secondary px-4">
            <Image size={64} className="mx-auto mb-4 opacity-50 md:w-24 md:h-24 text-theme-text-secondary" />
            <p className="text-sm md:text-base mb-4">No image file loaded</p>
            <button
              onClick={openFileExplorer}
              className="px-4 py-2 md:px-6 md:py-3 bg-theme-primary hover:bg-theme-secondary text-white rounded-lg flex items-center gap-2 mx-auto transition-colors text-sm md:text-base"
            >
              <FolderOpen size={18} className="md:w-5 md:h-5" />
              Open File
            </button>
          </div>
        )}
      </div>

      {/* Status Bar */}
      {imageUrl && (
        <div className="px-2 md:px-4 py-1.5 bg-theme-surface border-t border-theme-border text-xs text-theme-text-secondary flex-shrink-0">
          <span>Zoom: {zoom}% • Rotation: {rotation}°</span>
        </div>
      )}
    </div>
  );
};

export default ImageViewer;

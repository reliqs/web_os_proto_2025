import React, { useRef, useEffect, useState } from 'react';
import Draggable from 'react-draggable';
import { useWindowStore } from '../../stores/windowStore';
import { getAppById } from '../../utils/appRegistry';
import { Minimize2, Maximize2, X, Minus } from 'lucide-react';
import { snapToGrid, pixelToGrid, pixelSizeToGridUnits, DEFAULT_GRID_CONFIG } from '../../utils/bentoGrid';
import { isMobile } from '../../utils/mobileUtils';

interface WindowProps {
  id: string;
}

const Window: React.FC<WindowProps> = ({ id }) => {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const windowState = useWindowStore((state) => state.getWindow(id));
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const closeWindow = useWindowStore((state) => state.closeWindow);
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow);
  const maximizeWindow = useWindowStore((state) => state.maximizeWindow);
  const updateWindowPosition = useWindowStore((state) => state.updateWindowPosition);
  const updateWindowSize = useWindowStore((state) => state.updateWindowSize);
  const updateWindowGridCell = useWindowStore((state) => state.updateWindowGridCell);

  if (!windowState) return null;

  const app = getAppById(windowState.appId);
  if (!app) return null;

  const AppComponent = app.component;

  const handleDragStop = (_e: any, data: any) => {
    const { x, y } = data;

    // Snap to Bento Grid
    const snapped = snapToGrid(
      x,
      y,
      windowState.size.width,
      windowState.size.height,
      DEFAULT_GRID_CONFIG
    );

    // Update position and size to match grid
    updateWindowPosition(id, { x: snapped.x, y: snapped.y });
    updateWindowSize(id, { width: snapped.width, height: snapped.height });

    // Store grid cell information
    const gridCell = pixelToGrid(snapped.x, snapped.y, DEFAULT_GRID_CONFIG);
    const gridSize = pixelSizeToGridUnits(snapped.width, snapped.height, DEFAULT_GRID_CONFIG);

    // Update window store with grid cell info
    updateWindowGridCell(id, {
      col: gridCell.col,
      row: gridCell.row,
      width: gridSize.width,
      height: gridSize.height,
    });
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: windowState.size.width,
      height: windowState.size.height,
    });
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;

      const newWidth = Math.max(
        app.minSize?.width || 300,
        Math.min(app.maxSize?.width || Infinity, resizeStart.width + deltaX)
      );
      const newHeight = Math.max(
        app.minSize?.height || 200,
        Math.min(app.maxSize?.height || Infinity, resizeStart.height + deltaY)
      );

      updateWindowSize(id, { width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      setIsResizing(false);

      // Snap to grid on resize end
      const snapped = snapToGrid(
        windowState.position.x,
        windowState.position.y,
        windowState.size.width,
        windowState.size.height,
        DEFAULT_GRID_CONFIG
      );

      updateWindowPosition(id, { x: snapped.x, y: snapped.y });
      updateWindowSize(id, { width: snapped.width, height: snapped.height });

      // Update grid cell information
      const gridCell = pixelToGrid(snapped.x, snapped.y, DEFAULT_GRID_CONFIG);
      const gridSize = pixelSizeToGridUnits(snapped.width, snapped.height, DEFAULT_GRID_CONFIG);

      updateWindowGridCell(id, {
        col: gridCell.col,
        row: gridCell.row,
        width: gridSize.width,
        height: gridSize.height,
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeStart, app, id, updateWindowSize, updateWindowPosition, updateWindowGridCell, windowState.position, windowState.size]);

  if (windowState.isMinimized) return null;

  const mobile = isMobile();
  const dockHeight = mobile ? 64 : 80; // Account for mobile dock height

  const windowStyle: React.CSSProperties = windowState.isMaximized || mobile
    ? {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: `calc(100vh - ${dockHeight}px)`,
        zIndex: windowState.zIndex,
      }
    : {
        width: windowState.size.width,
        height: windowState.size.height,
        zIndex: windowState.zIndex,
      };

  return (
    <Draggable
      nodeRef={nodeRef}
      handle=".window-titlebar"
      disabled={windowState.isMaximized || mobile}
      position={windowState.isMaximized || mobile ? { x: 0, y: 0 } : windowState.position}
      onStop={handleDragStop}
      onDrag={(_, data) => {
        if (!windowState.isMaximized && !mobile) {
          updateWindowPosition(id, { x: data.x, y: data.y });
        }
      }}
    >
      <div
        ref={nodeRef}
        className="absolute rounded-lg overflow-hidden shadow-2xl backdrop-blur-xl"
        style={windowStyle}
        onMouseDown={() => focusWindow(id)}
      >
        {/* Title Bar */}
        <div
          className="window-titlebar flex items-center justify-between px-3 md:px-4 py-2 md:py-2 bg-theme-primary/10 backdrop-blur-md cursor-move select-none touch-none"
          onMouseDown={() => focusWindow(id)}
          onTouchStart={() => focusWindow(id)}
        >
          <div className="flex items-center gap-2">
            {(() => {
              const iconComponent = app.icon;
              if (typeof iconComponent === 'string') {
                return <span className="text-lg md:text-xl">{iconComponent}</span>;
              }
              const IconComponent = iconComponent;
              return <IconComponent size={mobile ? 18 : 20} className="text-theme-text" />;
            })()}
            <span className="text-xs md:text-sm font-medium text-theme-text truncate">{windowState.title}</span>
          </div>

          <div className="flex items-center gap-0.5 md:gap-1">
            {!mobile && (
              <button
                onClick={() => minimizeWindow(id)}
                className="p-2 md:p-1.5 hover:bg-white/10 rounded transition-colors"
                title="Minimize"
              >
                <Minus size={mobile ? 18 : 16} className="text-theme-text-secondary" />
              </button>
            )}
            {!mobile && (
              <button
                onClick={() => maximizeWindow(id)}
                className="p-2 md:p-1.5 hover:bg-white/10 rounded transition-colors"
                title={windowState.isMaximized ? 'Restore' : 'Maximize'}
              >
                {windowState.isMaximized ? (
                  <Minimize2 size={mobile ? 18 : 16} className="text-theme-text-secondary" />
                ) : (
                  <Maximize2 size={mobile ? 18 : 16} className="text-theme-text-secondary" />
                )}
              </button>
            )}
            <button
              onClick={() => closeWindow(id)}
              className="p-2 md:p-1.5 hover:bg-red-600 rounded transition-colors"
              title="Close"
            >
              <X size={mobile ? 20 : 16} className="text-theme-text-secondary hover:text-white" />
            </button>
          </div>
        </div>

        {/* Window Content */}
        <div
          className="h-[calc(100%-42px)] overflow-auto bg-theme-background"
          onClick={() => focusWindow(id)}
        >
          <AppComponent {...(windowState.props || {})} windowId={id} />
        </div>

        {/* Resize Handle - Hidden on mobile */}
        {!windowState.isMaximized && !mobile && (
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize"
            onMouseDown={handleResizeStart}
          >
            <div className="absolute bottom-1 right-1 w-2 h-2 border-r-2 border-b-2 border-theme-border"></div>
          </div>
        )}
      </div>
    </Draggable>
  );
};

export default Window;

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Pencil, Eraser, Square, Circle, Minus, Undo, Redo, Download, Trash2 } from 'lucide-react';

const Paint: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pencil' | 'eraser' | 'line' | 'rectangle' | 'circle'>('pencil');
  const [color, setColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(3);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const historyStepRef = useRef(-1);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [tempCanvas, setTempCanvas] = useState<ImageData | null>(null);

  const colors = [
    '#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff',
    '#ffff00', '#ff00ff', '#00ffff', '#ff8800', '#8800ff',
  ];

  // Keep ref in sync with state
  useEffect(() => {
    historyStepRef.current = historyStep;
  }, [historyStep]);

  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    setHistory(prev => {
      const currentStep = historyStepRef.current;
      const newHistory = prev.slice(0, currentStep + 1);
      newHistory.push(imageData);
      return newHistory;
    });
    setHistoryStep(prev => prev + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize with gray background
    ctx.fillStyle = '#1f2937'; // gray-800
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Save initial state
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory([imageData]);
    setHistoryStep(0);
    historyStepRef.current = 0;
  }, []);

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();

    // Scale coordinates from display size to canvas internal size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const getTouchPos = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0] || e.changedTouches[0];

    // Scale coordinates from display size to canvas internal size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getMousePos(e);
    setIsDrawing(true);
    setStartPos(pos);

    if (tool === 'pencil' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    } else {
      // Save canvas state for shapes
      setTempCanvas(ctx.getImageData(0, 0, canvas.width, canvas.height));
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getMousePos(e);

    if (tool === 'pencil') {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'eraser') {
      ctx.strokeStyle = '#1f2937'; // gray-800
      ctx.lineWidth = brushSize * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (startPos && tempCanvas) {
      // Restore canvas for shape preview
      ctx.putImageData(tempCanvas, 0, 0);

      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;

      const width = pos.x - startPos.x;
      const height = pos.y - startPos.y;

      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else if (tool === 'rectangle') {
        ctx.strokeRect(startPos.x, startPos.y, width, height);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(width * width + height * height);
        ctx.beginPath();
        ctx.arc(startPos.x, startPos.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setStartPos(null);
      setTempCanvas(null);
      // Add small delay to ensure last draw is complete
      setTimeout(() => saveToHistory(), 0);
    }
  };

  // Touch event handlers
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    // Only prevent default if touch is on canvas
    if (e.target === canvasRef.current) {
      e.preventDefault();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getTouchPos(e);
    setIsDrawing(true);
    setStartPos(pos);

    if (tool === 'pencil' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    } else {
      // Save canvas state for shapes
      setTempCanvas(ctx.getImageData(0, 0, canvas.width, canvas.height));
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    // Only prevent default if touch is on canvas and we're drawing
    if (e.target === canvasRef.current && isDrawing) {
      e.preventDefault();
    }
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getTouchPos(e);

    if (tool === 'pencil') {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'eraser') {
      ctx.strokeStyle = '#1f2937'; // gray-800
      ctx.lineWidth = brushSize * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (startPos && tempCanvas) {
      // Restore canvas for shape preview
      ctx.putImageData(tempCanvas, 0, 0);

      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;

      const width = pos.x - startPos.x;
      const height = pos.y - startPos.y;

      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else if (tool === 'rectangle') {
        ctx.strokeRect(startPos.x, startPos.y, width, height);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(width * width + height * height);
        ctx.beginPath();
        ctx.arc(startPos.x, startPos.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    // Only prevent default if touch is on canvas
    if (e.target === canvasRef.current) {
      e.preventDefault();
    }
    stopDrawing();
  };

  const handleUndo = () => {
    if (historyStep > 0) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const newStep = historyStep - 1;
      setHistoryStep(newStep);
      ctx.putImageData(history[newStep], 0, 0);
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const newStep = historyStep + 1;
      setHistoryStep(newStep);
      ctx.putImageData(history[newStep], 0, 0);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (confirm('Clear the entire canvas?')) {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveToHistory();
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'paint-drawing.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const ToolButton: React.FC<{
    icon: React.ReactNode;
    active: boolean;
    onClick: () => void;
    title: string;
  }> = ({ icon, active, onClick, title }) => (
    <button
      onClick={onClick}
      title={title}
      className={`p-3 rounded-lg transition-colors ${
        active
          ? 'bg-theme-primary text-white'
          : 'bg-theme-border text-theme-text hover:bg-gray-600'
      }`}
    >
      {icon}
    </button>
  );

  return (
    <div className="flex flex-col md:flex-row h-full bg-theme-background overflow-hidden">
      {/* Toolbar */}
      <div className="hidden md:flex w-20 bg-theme-surface border-r border-theme-border p-3 flex-col gap-3 flex-shrink-0">
        <ToolButton
          icon={<Pencil size={20} />}
          active={tool === 'pencil'}
          onClick={() => setTool('pencil')}
          title="Pencil"
        />
        <ToolButton
          icon={<Eraser size={20} />}
          active={tool === 'eraser'}
          onClick={() => setTool('eraser')}
          title="Eraser"
        />
        <ToolButton
          icon={<Minus size={20} />}
          active={tool === 'line'}
          onClick={() => setTool('line')}
          title="Line"
        />
        <ToolButton
          icon={<Square size={20} />}
          active={tool === 'rectangle'}
          onClick={() => setTool('rectangle')}
          title="Rectangle"
        />
        <ToolButton
          icon={<Circle size={20} />}
          active={tool === 'circle'}
          onClick={() => setTool('circle')}
          title="Circle"
        />

        <div className="border-t border-theme-border pt-3 mt-auto">
          <button
            onClick={handleUndo}
            disabled={historyStep <= 0}
            className="w-full p-3 rounded-lg bg-theme-border text-theme-text hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed mb-2"
            title="Undo"
          >
            <Undo size={20} />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyStep >= history.length - 1}
            className="w-full p-3 rounded-lg bg-theme-border text-theme-text hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed mb-2"
            title="Redo"
          >
            <Redo size={20} />
          </button>
          <button
            onClick={handleClear}
            className="w-full p-3 rounded-lg bg-red-600 text-white hover:bg-red-700 mb-2"
            title="Clear Canvas"
          >
            <Trash2 size={20} />
          </button>
          <button
            onClick={handleDownload}
            className="w-full p-3 rounded-lg bg-green-600 text-white hover:bg-green-700"
            title="Download"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar - Colors and Brush Size */}
        <div className="bg-theme-surface border-b border-theme-border p-2 flex flex-col sm:flex-row sm:items-center gap-2 flex-shrink-0">
          {/* Color Picker */}
          <div className="flex items-center gap-1 flex-shrink-0 overflow-x-auto">
            <div className="flex gap-1">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded border-2 transition-transform flex-shrink-0 ${
                    color === c ? 'border-blue-500 scale-110' : 'border-theme-border'
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer flex-shrink-0"
              title="Custom color"
            />
          </div>

          {/* Brush Size */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-xs text-theme-text-secondary flex-shrink-0">Size:</span>
            <input
              type="range"
              min="1"
              max="20"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="flex-1 min-w-0"
            />
            <span className="text-xs text-theme-text w-6 flex-shrink-0">{brushSize}</span>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 flex p-2 overflow-hidden min-h-0">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="border border-theme-border cursor-crosshair shadow-xl w-full h-full"
            style={{ touchAction: 'pinch-zoom' }}
          />
        </div>

        {/* Bottom Toolbar - Tools and Actions (Mobile Only) */}
        <div className="md:hidden bg-theme-surface border-t border-theme-border p-2 flex flex-col gap-2 flex-shrink-0">
          {/* Tool Selector */}
          <div className="flex items-center justify-center gap-2 flex-shrink-0">
            <button
              onClick={() => setTool('pencil')}
              className={`p-2.5 rounded ${tool === 'pencil' ? 'bg-theme-primary text-white' : 'bg-theme-border text-theme-text'}`}
              title="Pencil"
            >
              <Pencil size={18} />
            </button>
            <button
              onClick={() => setTool('eraser')}
              className={`p-2.5 rounded ${tool === 'eraser' ? 'bg-theme-primary text-white' : 'bg-theme-border text-theme-text'}`}
              title="Eraser"
            >
              <Eraser size={18} />
            </button>
            <button
              onClick={() => setTool('line')}
              className={`p-2.5 rounded ${tool === 'line' ? 'bg-theme-primary text-white' : 'bg-theme-border text-theme-text'}`}
              title="Line"
            >
              <Minus size={18} />
            </button>
            <button
              onClick={() => setTool('rectangle')}
              className={`p-2.5 rounded ${tool === 'rectangle' ? 'bg-theme-primary text-white' : 'bg-theme-border text-theme-text'}`}
              title="Rectangle"
            >
              <Square size={18} />
            </button>
            <button
              onClick={() => setTool('circle')}
              className={`p-2.5 rounded ${tool === 'circle' ? 'bg-theme-primary text-white' : 'bg-theme-border text-theme-text'}`}
              title="Circle"
            >
              <Circle size={18} />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center gap-2 flex-shrink-0">
            <button
              onClick={handleUndo}
              disabled={historyStep <= 0}
              className="p-2.5 rounded bg-theme-border text-theme-text disabled:opacity-50"
              title="Undo"
            >
              <Undo size={18} />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyStep >= history.length - 1}
              className="p-2.5 rounded bg-theme-border text-theme-text disabled:opacity-50"
              title="Redo"
            >
              <Redo size={18} />
            </button>
            <button
              onClick={handleClear}
              className="p-2.5 rounded bg-red-600 text-white"
              title="Clear"
            >
              <Trash2 size={18} />
            </button>
            <button
              onClick={handleDownload}
              className="p-2.5 rounded bg-green-600 text-white"
              title="Download"
            >
              <Download size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Paint;

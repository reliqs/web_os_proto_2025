import React, { useState, useEffect, useRef } from 'react';
import { useNotificationStore } from '../../stores/notificationStore';
import { ArrowLeft, ArrowRight, RotateCw, Home, Globe, AlertCircle } from 'lucide-react';

interface BrowserProps {
  file?: any;
}

const Browser: React.FC<BrowserProps> = ({ file }) => {
  const [url, setUrl] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const addNotification = useNotificationStore((state) => state.addNotification);

  useEffect(() => {
    if (file?.content) {
      // If a file is provided, render its HTML content
      if (typeof file.content === 'string') {
        // Create a blob URL for the HTML content
        const blob = new Blob([file.content], { type: 'text/html' });
        const blobUrl = URL.createObjectURL(blob);
        setUrl(blobUrl);
        setInputUrl(`file://${file.name}`);

        return () => URL.revokeObjectURL(blobUrl);
      } else if (file.content instanceof Blob) {
        const blobUrl = URL.createObjectURL(file.content);
        setUrl(blobUrl);
        setInputUrl(`file://${file.name}`);

        return () => URL.revokeObjectURL(blobUrl);
      }
    } else {
      // Default to a welcome page
      setInputUrl('about:blank');
      setUrl('');
    }
  }, [file]);

  const handleNavigate = (newUrl: string) => {
    if (!newUrl.trim()) return;

    setError('');
    setIsLoading(true);

    // Don't navigate if it's already a blob URL (local file)
    if (newUrl.startsWith('blob:') || newUrl.startsWith('file://')) {
      setIsLoading(false);
      return;
    }

    let finalUrl = newUrl;

    // Add protocol if missing
    if (!finalUrl.match(/^https?:\/\//i) && !finalUrl.startsWith('about:')) {
      // Check if it looks like a domain
      if (finalUrl.includes('.') || finalUrl.startsWith('localhost')) {
        finalUrl = 'https://' + finalUrl;
      } else {
        // Treat as search query
        finalUrl = `https://www.google.com/search?q=${encodeURIComponent(finalUrl)}`;
      }
    }

    setUrl(finalUrl);
    setInputUrl(finalUrl);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleNavigate(inputUrl);
  };

  const handleRefresh = () => {
    if (iframeRef.current) {
      iframeRef.current.src = url;
      setIsLoading(true);
    }
  };

  const handleHome = () => {
    const homeUrl = 'https://www.google.com';
    setUrl(homeUrl);
    setInputUrl(homeUrl);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    setError('');
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setError('Failed to load page. The site may not allow embedding.');
    addNotification({
      title: 'Browser Error',
      message: 'Some websites cannot be displayed in an iframe due to security restrictions.',
      type: 'warning',
      duration: 5000,
    });
  };

  const renderContent = () => {
    if (error) {
      return (
        <div className="flex items-center justify-center h-full bg-theme-background text-theme-text">
          <div className="text-center max-w-md">
            <AlertCircle size={64} className="mx-auto mb-4 text-yellow-500" />
            <h3 className="text-xl font-semibold mb-2">Unable to Load Page</h3>
            <p className="text-sm text-theme-text-secondary mb-4">{error}</p>
            <p className="text-xs text-theme-text-secondary">
              Note: Many websites block embedding for security. Try opening local HTML files instead!
            </p>
          </div>
        </div>
      );
    }

    if (!url || url === 'about:blank') {
      return (
        <div className="flex items-center justify-center h-full bg-theme-background text-theme-text">
          <div className="text-center">
            <Globe size={64} className="mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">Web Browser</h3>
            <p className="text-sm text-theme-text-secondary mb-4">
              Enter a URL or open an HTML file from File Explorer
            </p>
            <div className="text-xs text-theme-text-secondary space-y-1">
              <p>• View local HTML files you've created</p>
              <p>• Browse websites (some may block embedding)</p>
              <p>• Search directly from the address bar</p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
        <iframe
          ref={iframeRef}
          src={url}
          className="w-full h-full border-0"
          title="Browser Content"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-theme-background/50">
            <div className="flex items-center gap-2 text-white">
              <RotateCw size={20} className="animate-spin" />
              <span>Loading...</span>
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col h-full bg-theme-background overflow-hidden">
      {/* Address Bar */}
      <div className="flex items-center gap-1 md:gap-2 px-2 md:px-3 py-2 bg-theme-surface border-b border-theme-border flex-shrink-0">
        <div className="flex items-center gap-0.5 md:gap-1 flex-shrink-0">
          <button
            onClick={() => window.history.back()}
            disabled={false}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Back"
          >
            <ArrowLeft size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>
          <button
            onClick={() => window.history.forward()}
            disabled={false}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Forward"
          >
            <ArrowRight size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>
          <button
            onClick={handleRefresh}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors"
            title="Refresh"
          >
            <RotateCw size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>
          <button
            onClick={handleHome}
            className="p-1.5 md:p-2 hover:bg-theme-border rounded transition-colors hidden sm:flex"
            title="Home"
          >
            <Home size={16} className="text-theme-text md:w-4.5 md:h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-1 md:gap-2 min-w-0">
          <div className="flex-1 relative min-w-0">
            <Globe size={14} className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 text-theme-text-secondary md:w-4 md:h-4" />
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="URL or search..."
              className="w-full pl-8 md:pl-10 pr-2 md:pr-4 py-1.5 md:py-2 bg-theme-border border border-theme-border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs md:text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-3 md:px-4 py-1.5 md:py-2 bg-theme-primary hover:bg-theme-secondary rounded-lg text-xs md:text-sm font-medium transition-colors flex-shrink-0"
          >
            Go
          </button>
        </form>
      </div>

      {/* Browser Content */}
      <div className="flex-1 relative min-h-0">
        {renderContent()}
      </div>
    </div>
  );
};

export default Browser;

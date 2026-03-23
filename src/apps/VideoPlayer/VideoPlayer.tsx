import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipBack, SkipForward, FolderOpen, Film } from 'lucide-react';
import { useWindowStore } from '../../stores/windowStore';

interface VideoPlayerProps {
  file?: any;
  windowId?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ file }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const openWindow = useWindowStore((state) => state.openWindow);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [showControls, setShowControls] = useState(true);
  const [controlsTimeout, setControlsTimeout] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<any>(null);

  useEffect(() => {
    const currentFile = file || selectedFile;
    if (currentFile?.content) {
      // Handle blob content
      if (currentFile.content instanceof Blob) {
        const url = URL.createObjectURL(currentFile.content);
        setVideoUrl(url);
        return () => URL.revokeObjectURL(url);
      }
      // Handle URL string
      else if (typeof currentFile.content === 'string') {
        setVideoUrl(currentFile.content);
      }
    }
  }, [file, selectedFile]);

  const handleFileSelect = (selectedFile: any) => {
    setSelectedFile(selectedFile);
  };

  const openFileExplorer = () => {
    openWindow('file-explorer', 'File Explorer', 'file-explorer', {
      onFileSelect: handleFileSelect,
      requestingAppId: 'video-player',
    });
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);
    const handleEnded = () => setIsPlaying(false);

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('ended', handleEnded);
    };
  }, [videoUrl]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const time = parseFloat(e.target.value);
    video.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (isMuted) {
      setVolume(70);
      setIsMuted(false);
    } else {
      setVolume(0);
      setIsMuted(true);
    }
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + seconds));
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeout) {
      clearTimeout(controlsTimeout);
    }
    const timeout = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
    setControlsTimeout(timeout);
  };

  const handleVideoClick = () => {
    togglePlay();
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full bg-black flex items-center justify-center"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        if (isPlaying) {
          setShowControls(false);
        }
      }}
    >
      {/* Video Element */}
      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-full object-contain cursor-pointer"
          onClick={handleVideoClick}
        />
      ) : (
        <div className="text-center text-theme-text-secondary px-4">
          <Film size={64} className="mx-auto mb-4 opacity-50 md:w-24 md:h-24 text-theme-text-secondary" />
          <p className="text-sm md:text-base mb-4">No video file loaded</p>
          <button
            onClick={openFileExplorer}
            className="px-4 py-2 md:px-6 md:py-3 bg-theme-primary hover:bg-theme-secondary text-white rounded-lg flex items-center gap-2 mx-auto transition-colors text-sm md:text-base"
          >
            <FolderOpen size={18} className="md:w-5 md:h-5" />
            Open File Explorer
          </button>
          <p className="text-xs md:text-sm mt-4">Select a video file to play</p>
        </div>
      )}

      {/* Controls Overlay */}
      {videoUrl && (
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-300 ${
            showControls ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Progress Bar */}
          <div className="px-2 md:px-4 pt-4 md:pt-8 pb-1 md:pb-2">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-theme-border rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-theme-text mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="px-2 md:px-4 pb-2 md:pb-4 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1 md:gap-2">
              <button
                onClick={() => skip(-10)}
                className="p-1.5 md:p-2 hover:bg-white/10 rounded-full transition-colors"
                title="Skip back 10s"
              >
                <SkipBack size={16} className="text-white md:w-5 md:h-5" />
              </button>

              <button
                onClick={togglePlay}
                className="p-2 md:p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause size={20} className="text-white md:w-6 md:h-6" fill="white" />
                ) : (
                  <Play size={20} className="text-white md:w-6 md:h-6" fill="white" />
                )}
              </button>

              <button
                onClick={() => skip(10)}
                className="p-1.5 md:p-2 hover:bg-white/10 rounded-full transition-colors"
                title="Skip forward 10s"
              >
                <SkipForward size={16} className="text-white md:w-5 md:h-5" />
              </button>

              <div className="flex items-center gap-1 md:gap-2 ml-1 md:ml-2">
                <button
                  onClick={toggleMute}
                  className="p-1.5 md:p-2 hover:bg-white/10 rounded transition-colors"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX size={16} className="text-white md:w-5 md:h-5" />
                  ) : (
                    <Volume2 size={16} className="text-white md:w-5 md:h-5" />
                  )}
                </button>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-16 md:w-24 h-1 bg-theme-border rounded-lg appearance-none cursor-pointer slider"
                />

                <span className="text-xs text-white w-6 md:w-8">{volume}%</span>
              </div>
            </div>

            <div className="flex items-center gap-1 md:gap-2">
              <span className="text-xs md:text-sm text-white truncate max-w-32 md:max-w-none">{(file || selectedFile)?.name || 'Video'}</span>
              <button
                onClick={toggleFullscreen}
                className="p-1.5 md:p-2 hover:bg-white/10 rounded transition-colors flex-shrink-0"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? (
                  <Minimize size={16} className="text-white md:w-5 md:h-5" />
                ) : (
                  <Maximize size={16} className="text-white md:w-5 md:h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Center Play Button (when paused) */}
      {videoUrl && !isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-6 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-sm transition-colors"
        >
          <Play size={48} className="text-white" fill="white" />
        </button>
      )}

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          background: #3b82f6;
          border-radius: 50%;
          cursor: pointer;
        }
        .slider::-moz-range-thumb {
          width: 14px;
          height: 14px;
          background: #3b82f6;
          border-radius: 50%;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
};

export default VideoPlayer;

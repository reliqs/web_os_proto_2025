import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music, FolderOpen } from 'lucide-react';
import { useWindowStore } from '../../stores/windowStore';

interface AudioPlayerProps {
  file?: any;
  windowId?: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ file }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openWindow = useWindowStore((state) => state.openWindow);
  const animationRef = useRef<number | undefined>(undefined);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<any>(null);

  useEffect(() => {
    const currentFile = file || selectedFile;
    if (currentFile?.content) {
      // Handle blob content
      if (currentFile.content instanceof Blob) {
        const url = URL.createObjectURL(currentFile.content);
        setAudioUrl(url);
        return () => URL.revokeObjectURL(url);
      }
      // Handle URL string
      else if (typeof currentFile.content === 'string') {
        setAudioUrl(currentFile.content);
      }
    }
  }, [file, selectedFile]);

  const handleFileSelect = (selectedFile: any) => {
    setSelectedFile(selectedFile);
  };

  const openFileExplorer = () => {
    openWindow('file-explorer', 'File Explorer', 'file-explorer', {
      onFileSelect: handleFileSelect,
      requestingAppId: 'audio-player',
    });
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Setup Web Audio API for visualization
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;

    // Create audio context and analyser only once
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;

      // Create source from audio element
      sourceRef.current = audioContextRef.current.createMediaElementSource(audio);
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioUrl]);

  // Visualization loop
  useEffect(() => {
    if (!isPlaying || !analyserRef.current || !canvasRef.current) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      // Clear canvas
      ctx.fillStyle = 'rgb(17, 24, 39)'; // gray-900
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height * 0.8;

        // Create gradient for each bar
        const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
        gradient.addColorStop(0, `hsl(${(i / bufferLength) * 360}, 100%, 60%)`);
        gradient.addColorStop(1, `hsl(${(i / bufferLength) * 360}, 100%, 40%)`);

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const time = parseFloat(e.target.value);
    audio.currentTime = time;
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
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full bg-theme-background overflow-hidden">
      {/* Audio Visualizer */}
      <div className="flex-1 flex items-center justify-center p-2 md:p-4 lg:p-8 min-h-0">
        {audioUrl ? (
          <canvas
            ref={canvasRef}
            width={600}
            height={256}
            className="rounded-lg shadow-2xl bg-theme-background max-w-full max-h-full"
            style={{ width: '100%', height: 'auto', maxHeight: '256px' }}
          />
        ) : (
          <div className="w-32 h-32 md:w-48 md:h-48 lg:w-64 lg:h-64 bg-theme-surface rounded-lg shadow-2xl flex items-center justify-center border border-theme-border">
            <Music size={64} className="text-theme-text-secondary md:w-20 md:h-20 lg:w-24 lg:h-24" />
          </div>
        )}
      </div>

      {/* Track Info */}
      <div className="px-2 md:px-4 lg:px-8 pb-2 md:pb-4 text-center flex-shrink-0">
        <h2 className="text-sm md:text-lg lg:text-xl font-semibold text-theme-text mb-0.5 md:mb-1 truncate">
          {(file || selectedFile)?.name || 'No Track'}
        </h2>
        <p className="text-xs md:text-sm text-theme-text-secondary">Unknown Artist</p>
      </div>

      {/* Progress Bar */}
      <div className="px-2 md:px-4 lg:px-8 pb-2 md:pb-4 flex-shrink-0">
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={currentTime}
          onChange={handleSeek}
          className="w-full h-1 bg-theme-border rounded-lg appearance-none cursor-pointer slider"
          disabled={!audioUrl}
        />
        <div className="flex justify-between text-xs text-theme-text-secondary mt-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="px-2 md:px-4 lg:px-8 pb-2 md:pb-6 flex-shrink-0">
        <div className="flex items-center justify-center gap-2 md:gap-4 mb-3 md:mb-6">
          <button
            onClick={() => skip(-10)}
            disabled={!audioUrl}
            className="p-2 md:p-3 hover:bg-theme-surface rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Skip back 10s"
          >
            <SkipBack size={20} className="text-theme-text md:w-6 md:h-6" />
          </button>

          <button
            onClick={togglePlay}
            disabled={!audioUrl}
            className="p-3 md:p-4 bg-theme-primary hover:bg-theme-secondary rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={24} className="text-white md:w-7 md:h-7" fill="white" />
            ) : (
              <Play size={24} className="text-white md:w-7 md:h-7" fill="white" />
            )}
          </button>

          <button
            onClick={() => skip(10)}
            disabled={!audioUrl}
            className="p-2 md:p-3 hover:bg-theme-surface rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Skip forward 10s"
          >
            <SkipForward size={20} className="text-theme-text md:w-6 md:h-6" />
          </button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center justify-center gap-2 md:gap-3">
          <button
            onClick={toggleMute}
            className="p-1.5 md:p-2 hover:bg-theme-surface rounded transition-colors"
          >
            {isMuted || volume === 0 ? (
              <VolumeX size={18} className="text-theme-text md:w-5 md:h-5" />
            ) : (
              <Volume2 size={18} className="text-theme-text md:w-5 md:h-5" />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={handleVolumeChange}
            className="w-20 md:w-32 h-1 bg-theme-border rounded-lg appearance-none cursor-pointer slider"
          />

          <span className="text-xs text-theme-text-secondary w-8 md:w-10">{volume}%</span>
        </div>
      </div>

      {/* Hidden audio element */}
      {audioUrl && <audio ref={audioRef} src={audioUrl} />}

      {/* No file message */}
      {!audioUrl && (
        <div className="absolute inset-0 flex items-center justify-center bg-theme-background/80 pointer-events-none">
          <div className="text-center text-theme-text-secondary pointer-events-auto">
            <Music size={64} className="mx-auto mb-4 opacity-50" />
            <p className="mb-4">No audio file loaded</p>
            <button
              onClick={openFileExplorer}
              className="px-6 py-3 bg-theme-primary hover:bg-theme-secondary text-white rounded-lg flex items-center gap-2 mx-auto transition-colors"
            >
              <FolderOpen size={20} />
              Open File Explorer
            </button>
            <p className="text-sm mt-4">Select an audio file to play</p>
          </div>
        </div>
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

export default AudioPlayer;

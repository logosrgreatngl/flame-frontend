/// <reference types="vite/client" />

import React, { useState, useEffect, useRef, JSX } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Youtube,
  Download,
  Link2,
  Film,
  AlertTriangle,
  Clock,
  Eye,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  CheckCircle,
  History,
  Trash2,
  X,
  Play,
  Volume2,
  Check,
  Zap,
  HardDrive
} from 'lucide-react';
import { VideoInfo, VideoFormat, RecentSearch } from './types';

const API_BASE = import.meta.env.VITE_API_URL || '';

export interface DownloadFile {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  durationSeconds: number;
  sizeMb: string;
  itag: string | number;
  container: string;
  isAudio: boolean;
  status: 'downloading' | 'completed';
  progress: number;
  timestamp: number;
}

export default function App() {
  const [screen, setScreen] = useState<'home' | 'downloads'>('home');
  const [inputUrl, setInputUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'video' | 'audio' | 'videoOnly'>('video');
  const [selectedFormats, setSelectedFormats] = useState<{ itag: string | number, isAudio: boolean, format: VideoFormat }[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('flame_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('flame_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('flame_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // Download Files history and progress storage
  const [downloads, setDownloads] = useState<DownloadFile[]>(() => {
    try {
      const saved = localStorage.getItem('flame_downloads_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse storage), fallback', e);
    }
    // Pre-populate with beautiful mock items provided in the user's template
    return [
      {
        id: 'mock-1',
        title: 'Amazing Gaming Moments',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9TP-1CMUQ-ehAGE7luKqDUKF_OF87xOXQF_TqGpJLHmIVwtHpmrha6GemKtKhaxdQrYnfP6LmhwxnaMlMq557N1kPkS-v56CeuEUvi-h3cQfEqxsKn9djxVEZ2gmy_qVtdPF-MCdiAS8Iq0vDtS4h_KhLTTvRDkEyfpRff1BOuf37FUmpEKtFe-_Pes0qseDSgYVHTrIXjiltbgE7dM6EB0ULpY_BVCuRMTI5O2u5mAychX5rGeuqRFBpnnONDDO59G-cE3hK9YA',
        durationSeconds: 515,
        sizeMb: '150.0',
        itag: 22,
        container: 'mp4',
        isAudio: false,
        status: 'completed',
        progress: 100,
        timestamp: Date.now() - 3600000 * 2
      },
      {
        id: 'mock-2',
        title: 'Tec Tutorial: Compote Guide',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBv3Xilaz9rUoC8poFCdXrPRRbXNYnTFhbNvIfKsLtm0-oRSN2FqyzHuKXMvvnRysdr_hCJjUB3hEK5UAoHxnBRpgJY3OzlmqJS8gWN1ZEJWkD_B083ZN4hhOZEfCd1X6itdzdPGODUZP9YjuoVseSOmtrqh4fy8lThUSxV3axQjBOxkyZTBWggu4yqhqWYy-_68iS7zcaERuAZvODH9TOaFRzrt4SfD-63zQo5MhRBLcMEY4lPkS1Nj33hcrQ9dHskiNKd3wEa6_c',
        durationSeconds: 275,
        sizeMb: '100.0',
        itag: 140,
        container: 'mp3',
        isAudio: true,
        status: 'completed',
        progress: 100,
        timestamp: Date.now() - 3600000 * 24
      }
    ];
  });

  // Save downloads array to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('flame_downloads_v1', JSON.stringify(downloads));
  }, [downloads]);

  // Track finished downloads to trigger push notifications
  const prevDownloadsHooksRef = useRef(downloads);
  useEffect(() => {
    downloads.forEach(d => {
      const prev = prevDownloadsHooksRef.current.find(p => p.id === d.id);
      if (prev && prev.status === 'downloading' && d.status === 'completed') {
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          if (navigator.serviceWorker) {
            navigator.serviceWorker.ready.then(reg => {
              reg.showNotification('Download Complete', {
                body: `${d.title} has finished downloading.`,
                icon: d.thumbnailUrl
              });
            });
          } else {
            new Notification('Download Complete', {
              body: `${d.title} has finished downloading.`,
              icon: d.thumbnailUrl
            });
          }
        }
      }
    });
    prevDownloadsHooksRef.current = downloads;
  }, [downloads]);

  // Simulate progress loop for downloading items
  useEffect(() => {
    const interval = setInterval(() => {
      setDownloads(prev => {
        let changed = false;
const mapped = prev.map(item => {
  if (item.status === 'downloading') {
    changed = true;
    const nextProgress = item.progress + Math.floor(Math.random() * 15) + 3;
    if (nextProgress >= 100) {
      return { ...item, progress: 100, status: 'completed' as const };  // ← ADD 'as const'
    }
    return { ...item, progress: nextProgress };
  }
  return item;
});
        return changed ? mapped : prev;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  // Calculate dynamic storage usage state
  const totalStorageGb = 10.0;
  const calculatedUsedGb = (() => {
    const totalMb = downloads
      .filter(d => d.status === 'completed')
      .reduce((sum, current) => sum + parseFloat(current.sizeMb || '0'), 0);
    return Math.min(totalStorageGb, 2.5 + totalMb / 1024);
  })();

  const storagePercentage = Math.round((calculatedUsedGb / totalStorageGb) * 100);

  // Quick Action triggers
  const handleQuickAction = (type: 'paste' | 'help' | 'sample') => {
    if (type === 'paste') {
      navigator.clipboard.readText()
        .then(text => {
          if (text) {
            setInputUrl(text);
          } else {
            setInputUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
          }
        })
        .catch(() => {
          setInputUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
        });
    } else if (type === 'sample') {
      setInputUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    } else if (type === 'help') {
      alert(
        "💡 How to Download:\n\n" +
        "1. Copy any YouTube video link from your browser or application.\n" +
        "2. Paste it in the input area and click 'Download'.\n" +
        "3. Wait a few seconds for our server to analyze stream alternatives.\n" +
        "4. Choose format (Video MP4 or MP3 Audio) to initiate direct backend proxy streaming!"
      );
    }
  };

  const formatViews = (viewsStr: string | number) => {
    const views = typeof viewsStr === 'string' ? parseInt(viewsStr, 10) : viewsStr;
    if (isNaN(views)) return viewsStr;
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + 'M';
    } else if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const pad = (num: number) => num.toString().padStart(2, '0');

    if (hrs > 0) {
      return `${hrs}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  };

  // Fetch YouTube format info or Search
  const handleFetchWithUrl = async (input: string) => {
    setLoading(true);
    setError(null);
    setVideoInfo(null);
    setSearchResults([]);
    setShowFullDesc(false);

    try {
      const isUrl = input.trim().startsWith('http://') || input.trim().startsWith('https://');

      if (isUrl) {
        const response = await fetch(`${API_BASE}/api/video-info`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url: input }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to fetch video details.');
        setVideoInfo(data);
      } else {
        const response = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(input)}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to search YouTube.');
        setSearchResults(data.results || []);
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred while loading data.');
    } finally {
      setLoading(false);
    }
  };

  const handleFetchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    await handleFetchWithUrl(inputUrl);
  };

  // Handle single and multiple stream trigger
  const triggerSelectedDownloads = async () => {
    if (!videoInfo || selectedFormats.length === 0) return;

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    selectedFormats.forEach((item, index) => {
      const downloadId = 'id-' + Date.now() + '-' + index;
      const newDownload: DownloadFile = {
        id: downloadId,
        title: videoInfo.title,
        url: inputUrl,
        thumbnailUrl: videoInfo.thumbnailUrl,
        durationSeconds: videoInfo.durationSeconds,
        sizeMb: item.format.sizeMb || '45.0',
        itag: item.format.itag,
        container: item.isAudio ? 'mp3' : item.format.container,
        isAudio: item.isAudio,
        status: 'downloading',
        progress: 5,
        timestamp: Date.now()
      };

      setDownloads(prev => [newDownload, ...prev]);

      const downloadUrl = `${API_BASE}/api/download?url=${encodeURIComponent(inputUrl)}&itag=${item.format.itag}&title=${encodeURIComponent(videoInfo.title)}&audio=${item.isAudio ? 'true' : 'false'}`;

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${videoInfo.title}.${item.isAudio ? 'mp3' : item.format.container}`);

      if (index === 0) {
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setTimeout(() => {
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 800);
      }
    });

    setTimeout(() => {
      setScreen('downloads');
    }, 800);

    setSelectedFormats([]);
  };

  const toggleFormatSelection = (format: VideoFormat, isAudio: boolean) => {
    setSelectedFormats(prev => {
      const exists = prev.find(item => item.itag === format.itag && item.isAudio === isAudio);
      if (exists) {
        return prev.filter(item => !(item.itag === format.itag && item.isAudio === isAudio));
      }
      return [...prev, { itag: format.itag, isAudio, format }];
    });
  };

  const deleteDownloadItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloads(prev => prev.filter(item => item.id !== id));
  };

  const clearAllDownloads = () => {
    if (confirm('Are you sure you want to clear your downloads and history?')) {
      setDownloads([]);
    }
  };

  return (
    <div className="w-full flex justify-center min-h-screen">
      <main className="w-full max-w-md bg-background min-h-screen relative overflow-hidden pb-32">

        {/* Sidebar Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
              />

              {/* Drawer */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                className="fixed top-0 left-0 bottom-0 w-3/4 max-w-[300px] bg-surface-container-lowest z-50 shadow-2xl flex flex-col border-r border-surface-container-highest"
              >
                <div className="p-5 border-b border-surface-container-highest flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src="/icon.svg" alt="Flame Logo" className="w-6 h-6 select-none" />
                    <span className="font-bold text-lg text-on-surface">Flame Menu</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors cursor-pointer text-on-surface"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-3">
                  <button
                    type="button"
                    onClick={() => { setScreen('home'); setIsMenuOpen(false); }}
                    className={`flex items-center gap-3 p-4 rounded-2xl w-full text-left transition-colors font-medium text-sm ${screen === 'home' ? 'bg-surface-container text-on-surface' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
                  >
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: screen === 'home' ? "'FILL' 1" : "'FILL' 0" }}>home</span>
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => { setScreen('downloads'); setIsMenuOpen(false); }}
                    className={`flex items-center gap-3 p-4 rounded-2xl w-full text-left transition-colors font-medium text-sm ${screen === 'downloads' ? 'bg-surface-container text-on-surface' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
                  >
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: screen === 'downloads' ? "'FILL' 1" : "'FILL' 0" }}>download_for_offline</span>
                    Downloads History
                  </button>

                  <hr className="my-2 border-surface-container-highest border-t" />

                  <button
                    type="button"
                    onClick={() => { handleQuickAction('help'); setIsMenuOpen(false); }}
                    className="flex items-center gap-3 p-4 rounded-2xl w-full text-left transition-colors font-medium text-sm text-on-surface-variant hover:bg-surface-container-low"
                  >
                    <span className="material-symbols-outlined">help</span>
                    How it works
                  </button>
                </div>

                <div className="p-5 border-t border-surface-container-highest text-xs text-on-surface-variant flex justify-between items-center">
                  <span>Flame v2.1</span>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Top App Bar Custom Navigation */}
        <header className="flex justify-between items-center w-full px-5 h-16 bg-background top-0 z-20 sticky border-b border-surface-container-highest select-none">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open Menu"
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors cursor-pointer text-on-surface z-30 relative"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>menu</span>
          </button>

          {/* Flame Logo and branding */}
          <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => { setScreen('home'); setVideoInfo(null); }}>
            <img
              alt="Flame Logo"
              className="w-8 h-8 object-contain"
              src="/icon.svg"
            />
            <span className="text-xl font-bold font-display select-none tracking-tight bg-gradient-to-r from-primary to-[#ff5722] bg-clip-text text-transparent">Flame</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark Mode"
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors cursor-pointer text-on-surface"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('sample')}
              aria-label="Flame Promo"
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors cursor-pointer text-[#ff5722]"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
            </button>
          </div>
        </header>

        {/* Tab pill dynamic navigation */}
        <div className="px-5 mt-4 mb-6">
          <div className="bg-surface-container-low rounded-full p-1 flex items-center justify-between inner-shadow relative">
            <button
              onClick={() => setScreen('home')}
              type="button"
              className={`flex-1 py-3 text-center rounded-full font-semibold text-xs tracking-wide transition-all duration-300 z-10 cursor-pointer ${screen === 'home' ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Home
            </button>
            <button
              onClick={() => setScreen('downloads')}
              type="button"
              className={`flex-1 py-3 text-center rounded-full font-semibold text-xs tracking-wide transition-all duration-300 z-10 cursor-pointer ${screen === 'downloads' ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Downloads ({downloads.length})
            </button>
          </div>
        </div>

        {/* Dynamic Display Area */}
        <div className="px-5 space-y-6">
          <AnimatePresence mode="wait">
            {screen === 'home' ? (
              <motion.div
                key="home-screen"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Search & URL Input Card */}
                <section className="bg-surface-container-lowest rounded-3xl p-5 soft-shadow flex flex-col gap-4 border border-surface-container-highest">
                  <form onSubmit={handleFetchInfo} className="space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        placeholder="Paste URL or search keywords..."
                        className="w-full bg-surface-container-low border border-outline-variant rounded-full py-4 px-6 text-on-surface placeholder-[#444748] text-sm focus:outline-none focus:border-black transition-colors inner-shadow-well"
                      />
                    </div>

                    <div className="flex gap-3 mt-1">
                      <button
                        type="button"
                        onClick={() => handleQuickAction('paste')}
                        className="flex-grow flex items-center justify-center gap-2 bg-[#1a1a1a] border border-[#333] hover:bg-[#2a2a2a] text-white rounded-full py-3 shadow-lg transition-colors font-semibold text-xs cursor-pointer select-none"
                      >
                        <span className="material-symbols-outlined text-[18px]">content_paste</span>
                        <span>Auto Paste</span>
                      </button>

                      <button
                        type="submit"
                        disabled={loading || !inputUrl}
                        className="flex-grow flex items-center justify-center gap-2 bg-[#1a1a1a] border border-[#333] hover:bg-[#2a2a2a] disabled:opacity-50 text-white rounded-full py-3 shadow-lg transition-colors font-semibold text-xs cursor-pointer select-none"
                      >
                        {loading ? (
                          <>
                            <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[18px]">
                              {(inputUrl.trim().startsWith('http://') || inputUrl.trim().startsWith('https://')) ? 'download' : 'search'}
                            </span>
                            <span>
                              {(inputUrl.trim().startsWith('http://') || inputUrl.trim().startsWith('https://')) ? 'Fetch Video' : 'Search YouTube'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </section>

                {/* Error Block */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-secondary-container border border-error-container text-on-error-container rounded-2xl flex items-start gap-2 text-xs"
                  >
                    <AlertTriangle className="h-4 w-4 text-error shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-error">Extraction Failed</p>
                      <p className="mt-0.5 text-on-surface-variant">{error}</p>
                      <button
                        onClick={() => handleQuickAction('sample')}
                        type="button"
                        className="mt-2 text-xs font-semibold text-secondary hover:underline"
                      >
                        Try with our sample URL
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Search Results Block */}
                {searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-3"
                  >
                    <h2 className="text-sm font-bold text-on-surface flex items-center gap-2 px-1">
                      <span className="material-symbols-outlined text-[18px]">search</span>
                      Search Results
                    </h2>
                    <div className="space-y-3">
                      {searchResults.map((result) => (
                        <div
                          key={result.id}
                          className="bg-surface-container-lowest hover:bg-surface-container border border-surface-container-highest hover:border-primary/30 p-3 rounded-2xl flex gap-3 cursor-pointer transition-all"
                          onClick={() => {
                            setInputUrl(result.url);
                            setSearchResults([]);
                            handleFetchWithUrl(result.url);
                          }}
                        >
                          <div className="w-24 h-[68px] shrink-0 rounded-lg overflow-hidden bg-surface-container relative">
                            <img src={result.thumbnailUrl} alt={result.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <div className="absolute bottom-1 right-1 bg-black/80 px-1 rounded text-[9px] font-mono text-white">
                              {formatDuration(result.durationSeconds)}
                            </div>
                          </div>
                          <div className="min-w-0 flex-grow py-0.5 flex flex-col justify-between">
                            <h3 className="font-bold text-on-surface text-xs line-clamp-2 leading-tight">
                              {result.title}
                            </h3>
                            <p className="text-[10px] text-on-surface-variant truncate">
                              {result.author.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Video Info and download alternatives block */}
                {videoInfo && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface-container-lowest rounded-3xl p-5 soft-shadow border border-surface-container-highest flex flex-col gap-4"
                  >
                    {/* Media card header */}
                    <div className="flex gap-4">
                      <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-surface-container relative shadow-inner">
                        <img
                          src={videoInfo.thumbnailUrl}
                          alt="thumbnail"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute bottom-1 right-1 bg-primary/85 px-1.5 py-0.5 rounded text-[9px] font-mono text-on-primary">
                          {formatDuration(videoInfo.durationSeconds)}
                        </div>
                      </div>

                      <div className="min-w-0 flex-grow">
                        <span className="text-[10px] font-bold text-secondary uppercase tracking-wider bg-secondary-container px-2 py-0.5 rounded-md border border-secondary-fixed inline-block mb-1">
                          Detected Link
                        </span>
                        <h3 className="font-bold text-on-surface text-sm line-clamp-2 leading-tight">
                          {videoInfo.title}
                        </h3>
                        <p className="text-xs text-on-surface-variant truncate mt-1">
                          Channel: {videoInfo.author.name}
                        </p>
                        <p className="text-[10px] text-on-surface-variant opacity-70 mt-0.5 font-mono">
                          Views: {formatViews(videoInfo.viewCount)}
                        </p>
                      </div>
                    </div>

                    {/* Format Tabs Selector */}
                    <div className="flex bg-surface-container rounded-full p-1 mb-4 text-xs font-bold">
                      <button
                        onClick={() => setActiveTab('video')}
                        type="button"
                        className={`flex-1 py-2 text-center rounded-full transition-all duration-200 cursor-pointer ${activeTab === 'video'
                          ? 'bg-primary text-on-primary shadow-sm tracking-wide'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                          }`}
                      >
                        MP4 Video
                      </button>
                      <button
                        onClick={() => setActiveTab('audio')}
                        type="button"
                        className={`flex-1 py-2 text-center rounded-full transition-all duration-200 cursor-pointer ${activeTab === 'audio'
                          ? 'bg-secondary text-on-primary shadow-sm tracking-wide'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                          }`}
                      >
                        MP3 Audio
                      </button>
                      <button
                        onClick={() => setActiveTab('videoOnly')}
                        type="button"
                        className={`flex-1 py-2 px-1 text-center rounded-full transition-all duration-200 cursor-pointer ${activeTab === 'videoOnly'
                          ? 'bg-surface-tint text-on-primary shadow-sm tracking-wide'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                          }`}
                      >
                        Adaptive (Silent)
                      </button>
                    </div>

                    {/* Format list items matching theme */}
                    <div className="max-h-68 overflow-y-auto pr-2 space-y-2">
                      {activeTab === 'video' && (
                        videoInfo.formats.combined.length > 0 ? (
                          videoInfo.formats.combined.map(f => (
                            <div
                              key={f.itag}
                              onClick={() => toggleFormatSelection(f, false)}
                              className={`p-3 bg-surface-container-lowest border rounded-xl flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${selectedFormats.some(sel => sel.itag === f.itag && !sel.isAudio)
                                ? 'border-primary ring-1 ring-primary/50'
                                : 'border-surface-container-highest hover:border-primary/30'
                                }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className={`material-symbols-outlined text-[20px] transition-colors ${selectedFormats.some(sel => sel.itag === f.itag && !sel.isAudio)
                                  ? 'text-primary'
                                  : 'text-surface-container-highest'
                                  }`}>
                                  {selectedFormats.some(sel => sel.itag === f.itag && !sel.isAudio) ? 'check_circle' : 'radio_button_unchecked'}
                                </span>
                                <div>
                                  <p className="font-bold text-on-surface flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-[16px]">movie</span>
                                    <span className="text-sm">{f.qualityLabel}</span>
                                    {f.fps && <span className="text-[10px] bg-surface-container text-on-surface-variant opacity-90 px-1.5 py-0.5 rounded-md font-mono">{f.fps} fps</span>}
                                  </p>
                                  <p className="text-[11px] text-on-surface-variant opacity-80 font-mono mt-1">
                                    {f.container.toUpperCase()} {f.sizeMb ? `• ~${f.sizeMb} MB` : ''}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-xs text-on-surface-variant bg-surface-container rounded-xl">No combined video formats returned. Try Adaptive tab.</div>
                        )
                      )}

                      {activeTab === 'audio' && (
                        videoInfo.formats.audioOnly.length > 0 ? (
                          videoInfo.formats.audioOnly.map(f => (
                            <div
                              key={f.itag}
                              onClick={() => toggleFormatSelection(f, true)}
                              className={`p-3 bg-surface-container-lowest border rounded-xl flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${selectedFormats.some(sel => sel.itag === f.itag && sel.isAudio)
                                ? 'border-secondary ring-1 ring-secondary/50'
                                : 'border-surface-container-highest hover:border-secondary/30'
                                }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className={`material-symbols-outlined text-[20px] transition-colors ${selectedFormats.some(sel => sel.itag === f.itag && sel.isAudio)
                                  ? 'text-secondary'
                                  : 'text-surface-container-highest'
                                  }`}>
                                  {selectedFormats.some(sel => sel.itag === f.itag && sel.isAudio) ? 'check_circle' : 'radio_button_unchecked'}
                                </span>
                                <div>
                                  <p className="font-bold text-on-surface flex items-center gap-2">
                                    <span className="material-symbols-outlined text-secondary text-[16px]">music_note</span>
                                    <span className="text-sm">{f.qualityLabel} Extract</span>
                                  </p>
                                  <p className="text-[11px] text-on-surface-variant opacity-80 font-mono mt-1">
                                    {f.audioBitrate ? `${f.audioBitrate} kbps` : 'High Quality'} • MP3 {f.sizeMb ? `• ~${f.sizeMb} MB` : ''}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-xs text-on-surface-variant bg-surface-container rounded-xl">No audio tracks detected.</div>
                        )
                      )}

                      {activeTab === 'videoOnly' && (
                        videoInfo.formats.videoOnly.length > 0 ? (
                          videoInfo.formats.videoOnly.map(f => (
                            <div
                              key={f.itag}
                              onClick={() => toggleFormatSelection(f, false)}
                              className={`p-3 bg-surface-container-lowest border rounded-xl flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${selectedFormats.some(sel => sel.itag === f.itag && !sel.isAudio)
                                ? 'border-surface-tint ring-1 ring-surface-tint/50'
                                : 'border-surface-container-highest hover:border-surface-tint/30'
                                }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className={`material-symbols-outlined text-[20px] transition-colors ${selectedFormats.some(sel => sel.itag === f.itag && !sel.isAudio)
                                  ? 'text-surface-tint'
                                  : 'text-surface-container-highest'
                                  }`}>
                                  {selectedFormats.some(sel => sel.itag === f.itag && !sel.isAudio) ? 'check_circle' : 'radio_button_unchecked'}
                                </span>
                                <div>
                                  <p className="font-bold text-on-surface flex items-center gap-2">
                                    <span className="material-symbols-outlined text-surface-tint text-[16px]">videocam</span>
                                    <span className="text-sm">{f.qualityLabel}</span>
                                    <span className="text-[9px] border border-red-200/50 bg-red-500/10 text-red-500 dark:text-red-400 px-1.5 py-0.5 rounded-md uppercase tracking-wider">No Audio</span>
                                  </p>
                                  <p className="text-[11px] text-on-surface-variant opacity-80 font-mono mt-1">
                                    {f.container.toUpperCase()} {f.sizeMb ? `• ~${f.sizeMb} MB` : ''}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-xs text-on-surface-variant bg-surface-container rounded-xl">No adaptive formats online.</div>
                        )
                      )}
                    </div>

                    {selectedFormats.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 pt-4 border-t border-surface-container flex justify-between items-center"
                      >
                        <span className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                          <span className="bg-primary text-on-primary rounded-full w-5 h-5 flex items-center justify-center text-[10px]">{selectedFormats.length}</span>
                          Selected
                        </span>
                        <button
                          onClick={triggerSelectedDownloads}
                          className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-bold text-sm shadow flex items-center gap-2 hover:bg-inverse-surface transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
                          Download
                        </button>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* Recent Downloads Section inside Home */}
                <section className="flex flex-col gap-3">
                  <div className="flex justify-between items-center px-1">
                    <h2 className="font-bold text-base text-on-surface">Recent Conversions</h2>
                    {downloads.length > 0 && (
                      <button
                        onClick={clearAllDownloads}
                        type="button"
                        className="text-[11px] font-mono text-on-surface-variant hover:text-secondary flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Clear List</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {downloads.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setInputUrl(item.url);
                          handleFetchWithUrl(item.url);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="bg-surface-container-lowest rounded-2xl p-3 soft-shadow flex items-center gap-4 border border-surface-container-highest cursor-pointer hover:bg-surface-container-low transition-colors"
                      >
                        <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-surface-container relative">
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-primary/15 flex items-center justify-center">
                            <span className="material-symbols-outlined text-on-primary text-[24px]">play_arrow</span>
                          </div>
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <h3 className="font-bold text-xs text-on-surface truncate mb-1">
                            {item.title}
                          </h3>

                          {item.status === 'downloading' ? (
                            <>
                              <div className="flex justify-between text-[10px] text-on-surface-variant mb-1">
                                <span className="font-semibold text-error animate-pulse">Downloading...</span>
                                <span className="font-mono">{item.progress}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#ff5722] rounded-full transition-all duration-300"
                                  style={{ width: `${item.progress}%` }}
                                />
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-[10px] text-on-surface-variant mb-1.5">
                                {formatDuration(item.durationSeconds)} • {item.sizeMb} MB • {item.container.toUpperCase()}
                              </p>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] text-green-600 font-medium flex items-center gap-0.5">
                                  <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                  Ready
                                </span>
                                <span className="text-[9px] text-on-surface-variant opacity-70">•</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setInputUrl(item.url);
                                    handleFetchWithUrl(item.url);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  type="button"
                                  className="text-[10px] text-secondary hover:underline font-semibold cursor-pointer relative z-10"
                                >
                                  Extract again
                                </button>
                              </div>
                            </>
                          )}
                        </div>

                        <button
                          onClick={(e) => deleteDownloadItem(item.id, e)}
                          type="button"
                          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container text-on-surface-variant hover:text-secondary transition-colors shrink-0 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">close</span>
                        </button>
                      </div>
                    ))}

                    {downloads.length === 0 && (
                      <div className="text-center py-8 bg-transparent rounded-2xl border border-dashed border-surface-container-highest text-xs text-on-surface-variant">
                        No previous downloads converted yet. Paste an audio/video<br />URL to convert
                      </div>
                    )}
                  </div>
                </section>

                {/* Quick Actions Grid */}
                <section className="flex flex-col gap-3 mb-8">
                  <h2 className="font-bold text-lg text-on-surface px-1">Quick Actions</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => handleQuickAction('sample')}
                      type="button"
                      className="bg-surface-container-lowest rounded-3xl p-5 soft-shadow flex flex-col items-center justify-center gap-3 hover:bg-surface-container-low border border-surface-container-highest transition-colors relative overflow-hidden group cursor-pointer text-left select-none"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-50" />
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ffb5a0] to-[#ff5722] flex items-center justify-center shadow-sm relative z-10 group-hover:scale-105 transition-transform text-on-primary">
                        <span className="material-symbols-outlined text-on-primary text-[24px]">local_fire_department</span>
                      </div>
                      <span className="font-bold text-xs text-on-surface relative z-10">Use Sample Link</span>
                    </button>

                    <button
                      onClick={() => handleQuickAction('help')}
                      type="button"
                      className="bg-surface-container-lowest rounded-3xl p-5 soft-shadow flex flex-col items-center justify-center gap-3 hover:bg-surface-container-low border border-surface-container-highest transition-colors relative overflow-hidden group cursor-pointer text-left select-none"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-transparent opacity-50" />
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#c084fc] to-[#9333ea] flex items-center justify-center shadow-sm relative z-10 group-hover:scale-105 transition-transform text-on-primary">
                        <span className="material-symbols-outlined text-on-primary text-[24px]">help_outline</span>
                      </div>
                      <span className="font-bold text-xs text-on-surface relative z-10">How to Download</span>
                    </button>
                  </div>
                </section>
              </motion.div>
            ) : (
              /* Screen: Downloads list with storage space */
              <motion.div
                key="downloads-screen"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Storage Card Section */}
                <section className="bg-surface-container-lowest rounded-3xl p-6 soft-shadow border border-surface-container-highest">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-on-surface-variant" style={{ fontVariationSettings: "'FILL' 0" }}>hard_drive</span>
                      <h2 className="font-bold text-base text-on-surface">Active Device Storage</h2>
                    </div>
                    <span className="font-bold text-sm text-[#ff5722]">{storagePercentage}%</span>
                  </div>

                  <div className="flex justify-between items-center mb-2 text-xs text-on-surface-variant">
                    <span>{calculatedUsedGb.toFixed(1)} GB / {totalStorageGb.toFixed(0)} GB used</span>
                    <span className="text-on-surface-variant opacity-70">Free {(totalStorageGb - calculatedUsedGb).toFixed(1)} GB</span>
                  </div>

                  {/* Dynamic Progress Bar */}
                  <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#ff5722] h-full rounded-full transition-all duration-500"
                      style={{ width: `${storagePercentage}%` }}
                    />
                  </div>
                </section>

                {/* Downloaded list completed */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="font-bold text-sm text-on-surface">Converted Items List</h3>
                    {downloads.length > 0 && (
                      <button
                        onClick={clearAllDownloads}
                        type="button"
                        className="text-[10px] font-mono text-on-surface-variant opacity-70 hover:text-red-500 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Reset files</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    <AnimatePresence>
                      {downloads.map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -20, scale: 0.95 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                          transition={{ duration: 0.3 }}
                          className="bg-surface-container-lowest rounded-2xl p-4 flex gap-4 soft-shadow border border-surface-container-highest/60 relative"
                        >
                          <div className="w-20 h-20 rounded-xl overflow-hidden relative flex-shrink-0 bg-surface-container">
                            <img
                              src={item.thumbnailUrl}
                              alt={item.title}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                              <span className="material-symbols-outlined text-on-primary text-3xl drop-shadow-md" style={{ fontVariationSettings: "'FILL' 1" }}>
                                {item.isAudio ? 'music_note' : 'play_arrow'}
                              </span>
                            </div>
                          </div>

                          <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                            <div>
                              <div className="flex justify-between items-start">
                                <h3 className="font-bold text-sm text-on-surface leading-tight pr-6 line-clamp-2">
                                  {item.title}
                                </h3>
                                <button
                                  onClick={(e) => deleteDownloadItem(item.id, e)}
                                  aria-label="Remove item"
                                  className="text-on-surface-variant opacity-70 hover:text-secondary transition-colors absolute top-4 right-4 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined">delete</span>
                                </button>
                              </div>

                              <p className="text-[11px] text-on-surface-variant mt-1 flex items-center gap-1 font-mono">
                                <span>Duration: {formatDuration(item.durationSeconds)}</span>
                                <span>•</span>
                                <span>Size: {item.sizeMb} MB</span>
                                <span className="bg-secondary-container text-secondary px-1 rounded font-bold">{item.container.toUpperCase()}</span>
                              </p>
                            </div>

                            <div className="flex justify-between items-center mt-2">
                              <span className="text-[10px] text-on-surface-variant opacity-70">
                                {new Date(item.timestamp).toLocaleDateString()}
                              </span>

                              <button
                                onClick={() => {
                                  const downloadUrl = `${API_BASE}/api/download?url=${encodeURIComponent(item.url)}&itag=${item.itag}&title=${encodeURIComponent(item.title)}&audio=${item.isAudio ? 'true' : 'false'}`;
                                  window.open(downloadUrl, '_blank');
                                }}
                                type="button"
                                className="bg-primary hover:bg-[#ff5722] text-on-primary px-5 py-1.5 rounded-full font-bold text-xs hover:opacity-90 transition-all shadow-sm cursor-pointer select-none"
                              >
                                {item.status === 'downloading' ? `Pending ${item.progress}%` : 'Save File'}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {downloads.length === 0 && (
                      <div className="text-center py-12 bg-surface-container-lowest rounded-3xl p-6 soft-shadow border border-dashed border-gray-200">
                        <span className="material-symbols-outlined text-[48px] text-gray-300 animate-bounce">download_for_offline</span>
                        <p className="text-xs text-on-surface-variant opacity-80 font-medium mt-3">Your Downloads folder is empty</p>
                        <p className="text-[11px] text-on-surface-variant mt-1">Files downloaded will stream to your browser as attachments dynamically.</p>
                        <button
                          onClick={() => setScreen('home')}
                          className="mt-4 bg-primary text-on-primary px-5 py-2 rounded-full font-bold text-xs inline-block cursor-pointer"
                        >
                          Convert a video now
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-6 pb-6 pt-3 bg-surface-container-lowest/90 backdrop-blur-md shadow-[0_-4px_20px_0_rgba(0,0,0,0.05)] select-none rounded-t-2xl border-t border-surface-container-highest">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className={`flex flex-col items-center justify-center py-2 px-6 rounded-3xl transition-all duration-300 cursor-pointer ${screen === 'home' ? 'bg-white text-black scale-100' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
          >
            <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: screen === 'home' ? "'FILL' 1" : "'FILL' 0" }}>home</span>
            <span className="text-[10px] font-bold tracking-tight">Home</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('downloads')}
            className={`flex flex-col items-center justify-center py-2 px-6 rounded-3xl transition-all duration-300 cursor-pointer ${screen === 'downloads' ? 'bg-white text-black scale-100' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
          >
            <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: screen === 'downloads' ? "'FILL' 1" : "'FILL' 0" }}>download_for_offline</span>
            <span className="text-[10px] font-bold tracking-tight">Downloads ({downloads.length})</span>
          </button>
        </nav>

        <footer className="w-full text-center mt-8 py-6 text-on-surface-variant opacity-70 text-[10px] font-mono select-none">
          <p>Flame • High-velocity YouTube MP3/MP4 Converter</p>
          <p className="mt-0.5">Proxy server hosted on Cloud Container engine</p>
        </footer>

      </main>
    </div>
  );
}
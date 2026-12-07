import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useApp } from './AppContext';
import {
  buildAyahAudioApiUrl,
  getGlobalAyahNumber,
  getReciterById,
  getSurahAyahCount,
  resolveReciterBitrate,
  type VerifiedReciterId,
} from '../shared/audioCatalog';
import { SURAH_NAMES_BN } from '../shared/surahNamesBn';
import {
  prefetchSingleAyahAudio,
  resolveCachedAyahBlobUrl,
} from '../state/audioOfflineCache';

export type SleepTimerMode = 'off' | '10m' | '15m' | '30m' | '45m' | 'end_of_surah';

export interface ActiveAudioTrack {
  surahNumber: number;
  ayahNumber: number;
  totalAyahs: number;
  globalAyahNumber: number;
  surahNameBn: string;
  surahNameEn: string;
  reciterId: VerifiedReciterId;
  bitrate: number;
  fromOfflineCache: boolean;
}

interface AudioPlayerContextValue {
  track: ActiveAudioTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  sleepTimerMode: SleepTimerMode;
  sleepRemainingSec: number | null;
  playSurahAyah: (surahNumber: number, ayahNumber?: number, overrideReciterId?: VerifiedReciterId) => void;
  togglePlayPause: () => void;
  nextAyah: () => void;
  prevAyah: () => void;
  seekTo: (seconds: number) => void;
  stopAndClose: () => void;
  selectReciter: (reciterId: VerifiedReciterId) => void;
  setSleepTimer: (mode: SleepTimerMode) => void;
  isAyahActive: (surahNumber: number, ayahNumber: number) => boolean;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

const SLEEP_MINUTES: Record<Exclude<SleepTimerMode, 'off' | 'end_of_surah'>, number> = {
  '10m': 10,
  '15m': 15,
  '30m': 30,
  '45m': 45,
};

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const { state, locale, updatePreferences, pushToast } = useApp();
  const {
    selectedReciterId,
    audioLowDataMode,
    audioPlaybackSpeed,
    audioRepeatMode,
    audioAutoAdvance,
  } = state.preferences;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const revokeBlobRef = useRef<(() => void) | null>(null);
  const loadSeqRef = useRef(0);

  const [track, setTrack] = useState<ActiveAudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sleepTimerMode, setSleepTimerMode] = useState<SleepTimerMode>('off');
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);

  // Refs to read latest settings cleanly inside HTMLAudioElement event listeners
  const trackRef = useRef<ActiveAudioTrack | null>(null);
  trackRef.current = track;
  const repeatRef = useRef(audioRepeatMode);
  repeatRef.current = audioRepeatMode;
  const autoAdvanceRef = useRef(audioAutoAdvance);
  autoAdvanceRef.current = audioAutoAdvance;
  const speedRef = useRef(audioPlaybackSpeed);
  speedRef.current = audioPlaybackSpeed;
  const sleepModeRef = useRef(sleepTimerMode);
  sleepModeRef.current = sleepTimerMode;
  const localeRef = useRef(locale);
  localeRef.current = locale;

  const cleanupBlobUrl = useCallback(() => {
    if (revokeBlobRef.current) {
      revokeBlobRef.current();
      revokeBlobRef.current = null;
    }
  }, []);

  const getAudioEl = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined') return null;
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = 'auto';
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const loadAndPlay = useCallback(
    async (
      surahNumber: number,
      ayahNumber: number,
      reciterId: VerifiedReciterId,
      lowData: boolean,
      autoPlay: boolean
    ) => {
      const el = getAudioEl();
      if (!el) return;

      const totalAyahs = getSurahAyahCount(surahNumber);
      const safeAyah = Math.min(Math.max(1, ayahNumber), Math.max(1, totalAyahs));
      const globalAyahNumber = getGlobalAyahNumber(surahNumber, safeAyah);
      if (!globalAyahNumber || totalAyahs <= 0) return;

      const bitrate = resolveReciterBitrate(reciterId, lowData);
      const meta = SURAH_NAMES_BN[surahNumber - 1];
      const seq = ++loadSeqRef.current;

      setError(null);
      setIsBuffering(true);
      setCurrentTime(0);
      setDuration(0);

      cleanupBlobUrl();

      const cached = await resolveCachedAyahBlobUrl(reciterId, bitrate, globalAyahNumber);
      if (seq !== loadSeqRef.current) {
        cached?.revoke();
        return;
      }

      let srcUrl: string;
      let fromOfflineCache = false;
      if (cached) {
        srcUrl = cached.blobUrl;
        revokeBlobRef.current = cached.revoke;
        fromOfflineCache = true;
      } else {
        srcUrl = buildAyahAudioApiUrl(reciterId, bitrate, globalAyahNumber);
      }

      const nextTrack: ActiveAudioTrack = {
        surahNumber,
        ayahNumber: safeAyah,
        totalAyahs,
        globalAyahNumber,
        surahNameBn: meta?.nameBn ?? `সূরা ${surahNumber}`,
        surahNameEn: `Surah ${surahNumber}`,
        reciterId,
        bitrate,
        fromOfflineCache,
      };
      setTrack(nextTrack);

      el.src = srcUrl;
      el.playbackRate = speedRef.current;

      if (autoPlay) {
        try {
          await el.play();
          if (seq === loadSeqRef.current) {
            setIsPlaying(true);
            setIsBuffering(false);
          }
        } catch (err) {
          if (seq === loadSeqRef.current) {
            setIsPlaying(false);
            setIsBuffering(false);
            const msg = err instanceof Error ? err.name : '';
            if (msg !== 'AbortError') {
              setError(
                localeRef.current === 'bn'
                  ? 'অডিও চালু করা যায়নি। ইন্টারনেট সংযোগ বা অফলাইন ক্যাশ পরীক্ষা করুন।'
                  : 'Could not start audio playback. Check your connection or offline cache.'
              );
            }
          }
        }
      } else {
        setIsBuffering(false);
      }

      // Gently preload the immediately following ayah in the background for crisp transitions
      if (safeAyah < totalAyahs && globalAyahNumber < 6236) {
        void prefetchSingleAyahAudio(reciterId, bitrate, globalAyahNumber + 1);
      }
    },
    [cleanupBlobUrl, getAudioEl]
  );

  const playSurahAyah = useCallback(
    (surahNumber: number, ayahNumber = 1, overrideReciterId?: VerifiedReciterId) => {
      const targetReciter = overrideReciterId ?? selectedReciterId;
      if (overrideReciterId && overrideReciterId !== selectedReciterId) {
        updatePreferences({ selectedReciterId: overrideReciterId });
      }
      const current = trackRef.current;
      const el = getAudioEl();
      if (
        el &&
        current &&
        current.surahNumber === surahNumber &&
        current.ayahNumber === ayahNumber &&
        current.reciterId === targetReciter
      ) {
        if (el.paused) {
          void el.play().then(() => setIsPlaying(true)).catch(() => {});
        } else {
          el.pause();
          setIsPlaying(false);
        }
        return;
      }
      void loadAndPlay(surahNumber, ayahNumber, targetReciter, audioLowDataMode, true);
    },
    [selectedReciterId, audioLowDataMode, updatePreferences, getAudioEl, loadAndPlay]
  );

  const togglePlayPause = useCallback(() => {
    const el = getAudioEl();
    if (!el || !trackRef.current) return;
    if (el.paused) {
      setError(null);
      void el
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setError(
            localeRef.current === 'bn'
              ? 'অডিও পুনরায় চালু করা যায়নি।'
              : 'Could not resume audio playback.'
          );
        });
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [getAudioEl]);

  const nextAyah = useCallback(() => {
    const cur = trackRef.current;
    if (!cur) return;
    if (cur.ayahNumber < cur.totalAyahs) {
      void loadAndPlay(cur.surahNumber, cur.ayahNumber + 1, cur.reciterId, audioLowDataMode, true);
    } else if (cur.surahNumber < 114) {
      void loadAndPlay(cur.surahNumber + 1, 1, cur.reciterId, audioLowDataMode, true);
    }
  }, [audioLowDataMode, loadAndPlay]);

  const prevAyah = useCallback(() => {
    const cur = trackRef.current;
    const el = getAudioEl();
    if (!cur) return;
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (cur.ayahNumber > 1) {
      void loadAndPlay(cur.surahNumber, cur.ayahNumber - 1, cur.reciterId, audioLowDataMode, true);
    } else if (cur.surahNumber > 1) {
      const prevTotal = getSurahAyahCount(cur.surahNumber - 1);
      void loadAndPlay(cur.surahNumber - 1, Math.max(1, prevTotal), cur.reciterId, audioLowDataMode, true);
    }
  }, [audioLowDataMode, getAudioEl, loadAndPlay]);

  const seekTo = useCallback(
    (seconds: number) => {
      const el = getAudioEl();
      if (!el || !Number.isFinite(seconds)) return;
      const max = Number.isFinite(el.duration) ? el.duration : 0;
      const clamped = Math.min(Math.max(0, seconds), max);
      el.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [getAudioEl]
  );

  const stopAndClose = useCallback(() => {
    const el = audioRef.current;
    loadSeqRef.current++;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    cleanupBlobUrl();
    setTrack(null);
    setIsPlaying(false);
    setIsBuffering(false);
    setError(null);
    setCurrentTime(0);
    setDuration(0);
    setSleepTimerMode('off');
    setSleepRemainingSec(null);
  }, [cleanupBlobUrl]);

  const selectReciter = useCallback(
    (reciterId: VerifiedReciterId) => {
      updatePreferences({ selectedReciterId: reciterId });
      const cur = trackRef.current;
      if (cur && cur.reciterId !== reciterId) {
        const wasPlaying = isPlaying;
        void loadAndPlay(cur.surahNumber, cur.ayahNumber, reciterId, audioLowDataMode, wasPlaying);
      }
    },
    [updatePreferences, isPlaying, audioLowDataMode, loadAndPlay]
  );

  const setSleepTimer = useCallback(
    (mode: SleepTimerMode) => {
      setSleepTimerMode(mode);
      if (mode === 'off') {
        setSleepRemainingSec(null);
        return;
      }
      if (mode === 'end_of_surah') {
        setSleepRemainingSec(null);
        pushToast(
          localeRef.current === 'bn'
            ? 'স্লিপ টাইমার: এই সূরা শেষ হলে তিলাওয়াত বন্ধ হবে।'
            : 'Sleep timer: Playback will pause at the end of this Surah.',
          'info'
        );
        return;
      }
      const mins = SLEEP_MINUTES[mode];
      setSleepRemainingSec(mins * 60);
      pushToast(
        localeRef.current === 'bn'
          ? `স্লিপ টাইমার ${mins} মিনিটের জন্য চালু হয়েছে।`
          : `Sleep timer set for ${mins} minutes.`,
        'info'
      );
    },
    [pushToast]
  );

  // Sync playback rate dynamically without interrupting playback
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = audioPlaybackSpeed;
    }
  }, [audioPlaybackSpeed]);

  // Attach core HTMLAudioElement event listeners once
  useEffect(() => {
    const el = getAudioEl();
    if (!el) return;

    const handleTimeUpdate = () => {
      setCurrentTime(el.currentTime || 0);
    };
    const handleLoadedMeta = () => {
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      el.playbackRate = speedRef.current;
    };
    const handleWaiting = () => setIsBuffering(true);
    const handleCanPlay = () => setIsBuffering(false);
    const handlePlay = () => {
      setIsPlaying(true);
      setIsBuffering(false);
    };
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      if (trackRef.current) {
        setError(
          localeRef.current === 'bn'
            ? 'এই আয়াতের অডিও লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন বা পুনরায় চেষ্টা করুন।'
            : 'Unable to load audio for this ayah. Please check your connection or retry.'
        );
      }
    };
    const handleEnded = () => {
      const cur = trackRef.current;
      if (!cur) return;

      // 1. Repeat current Ayah
      if (repeatRef.current === 'ayah') {
        el.currentTime = 0;
        void el.play().catch(() => {});
        return;
      }

      // 2. Advance to next Ayah in same Surah
      if (cur.ayahNumber < cur.totalAyahs) {
        void loadAndPlay(cur.surahNumber, cur.ayahNumber + 1, cur.reciterId, audioLowDataMode, true);
        return;
      }

      // 3. End of Surah reached
      if (sleepModeRef.current === 'end_of_surah') {
        setIsPlaying(false);
        setSleepTimerMode('off');
        setSleepRemainingSec(null);
        pushToast(
          localeRef.current === 'bn'
            ? 'সূরা শেষ হওয়ায় স্লিপ টাইমার তিলাওয়াত বন্ধ করেছে।'
            : 'Sleep timer paused playback at the end of the Surah.',
          'info'
        );
        return;
      }

      if (repeatRef.current === 'surah') {
        void loadAndPlay(cur.surahNumber, 1, cur.reciterId, audioLowDataMode, true);
        return;
      }

      if (autoAdvanceRef.current && cur.surahNumber < 114) {
        void loadAndPlay(cur.surahNumber + 1, 1, cur.reciterId, audioLowDataMode, true);
        return;
      }

      setIsPlaying(false);
    };

    el.addEventListener('timeupdate', handleTimeUpdate);
    el.addEventListener('loadedmetadata', handleLoadedMeta);
    el.addEventListener('waiting', handleWaiting);
    el.addEventListener('canplay', handleCanPlay);
    el.addEventListener('play', handlePlay);
    el.addEventListener('pause', handlePause);
    el.addEventListener('error', handleError);
    el.addEventListener('ended', handleEnded);

    return () => {
      el.removeEventListener('timeupdate', handleTimeUpdate);
      el.removeEventListener('loadedmetadata', handleLoadedMeta);
      el.removeEventListener('waiting', handleWaiting);
      el.removeEventListener('canplay', handleCanPlay);
      el.removeEventListener('play', handlePlay);
      el.removeEventListener('pause', handlePause);
      el.removeEventListener('error', handleError);
      el.removeEventListener('ended', handleEnded);
    };
  }, [audioLowDataMode, getAudioEl, loadAndPlay, pushToast]);

  // Countdown tick for minute-based Sleep Timer
  useEffect(() => {
    if (sleepRemainingSec === null) return;
    if (sleepRemainingSec <= 0) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      setSleepTimerMode('off');
      setSleepRemainingSec(null);
      pushToast(
        localeRef.current === 'bn'
          ? 'স্লিপ টাইমার শেষ হওয়ায় তিলাওয়াত বিরতি দেওয়া হয়েছে।'
          : 'Sleep timer finished. Recitation paused.',
        'info'
      );
      return;
    }

    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepRemainingSec, pushToast]);

  // Media Session API for hardware / OS media controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !track) return;
    const reciter = getReciterById(track.reciterId);
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${track.surahNumber}. ${locale === 'bn' ? track.surahNameBn : track.surahNameEn} (${track.surahNumber}:${track.ayahNumber})`,
        artist: locale === 'bn' ? reciter.nameBn : reciter.nameEn,
        album: 'NOOR — Quran Recitation',
      });
      navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('previoustrack', () => prevAyah());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextAyah());
    } catch {
      // Ignore on unsupported browsers
    }
  }, [track, locale, togglePlayPause, prevAyah, nextAyah]);

  // Clean up audio element & blob URL on provider unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      cleanupBlobUrl();
    };
  }, [cleanupBlobUrl]);

  const isAyahActive = useCallback(
    (surahNumber: number, ayahNumber: number) =>
      Boolean(
        track && track.surahNumber === surahNumber && track.ayahNumber === ayahNumber
      ),
    [track]
  );

  const value = useMemo<AudioPlayerContextValue>(
    () => ({
      track,
      isPlaying,
      isBuffering,
      error,
      currentTime,
      duration,
      sleepTimerMode,
      sleepRemainingSec,
      playSurahAyah,
      togglePlayPause,
      nextAyah,
      prevAyah,
      seekTo,
      stopAndClose,
      selectReciter,
      setSleepTimer,
      isAyahActive,
    }),
    [
      track,
      isPlaying,
      isBuffering,
      error,
      currentTime,
      duration,
      sleepTimerMode,
      sleepRemainingSec,
      playSurahAyah,
      togglePlayPause,
      nextAyah,
      prevAyah,
      seekTo,
      stopAndClose,
      selectReciter,
      setSleepTimer,
      isAyahActive,
    ]
  );

  return <AudioPlayerContext.Provider value={value}>{children}</AudioPlayerContext.Provider>;
}

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
  }
  return ctx;
}

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CloudDownload,
  Headphones,
  Loader2,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Search,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudioPlayer, type SleepTimerMode } from '../context/AudioPlayerContext';
import {
  getReciterById,
  resolveReciterBitrate,
  VERIFIED_RECITERS,
  type VerifiedReciterId,
} from '../shared/audioCatalog';
import { FEATURED_REGULAR_SURAHS } from '../shared/featuredSurahs';
import type { SurahSummary } from '../shared/quranTypes';
import { CANONICAL_SURAH_AYAH_COUNTS, SURAH_NAMES_BN } from '../shared/surahNamesBn';
import type { AudioRepeatMode } from '../shared/validation';
import {
  clearAllOfflineAudioCache,
  downloadSurahAudioOffline,
  getAudioCacheStats,
  removeSurahAudioCache,
  type AudioOfflineCacheStats,
} from '../state/audioOfflineCache';
import { loadSurahIndex } from '../state/quranOfflineCache';
import { Button, SurfaceCard } from '../components/ui/Primitives';

type AudioHubTab = 'surahs' | 'reciters' | 'offline';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

const SLEEP_OPTIONS: Array<{ id: SleepTimerMode; bn: string; en: string }> = [
  { id: 'off', bn: 'বন্ধ', en: 'Off' },
  { id: '10m', bn: '১০ মিনিট', en: '10 min' },
  { id: '15m', bn: '১৫ মিনিট', en: '15 min' },
  { id: '30m', bn: '৩০ মিনিট', en: '30 min' },
  { id: '45m', bn: '৪৫ মিনিট', en: '45 min' },
  { id: 'end_of_surah', bn: 'সূরা শেষে', en: 'End of Surah' },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function formatStorageSize(kb: number): string {
  if (kb <= 0) return '0 KB';
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

export function AudioView() {
  const { locale, state, updatePreferences, openSurah, navigate, pushToast } = useApp();
  const {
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
    selectReciter,
    setSleepTimer,
  } = useAudioPlayer();

  const {
    selectedReciterId,
    audioRepeatMode,
    audioPlaybackSpeed,
    audioLowDataMode,
    audioAutoAdvance,
    audioFollowAlongScroll,
  } = state.preferences;

  const activeReciter = getReciterById(selectedReciterId);
  const activeBitrate = resolveReciterBitrate(selectedReciterId, audioLowDataMode);

  const [tab, setTab] = useState<AudioHubTab>('surahs');
  const [surahQuery, setSurahQuery] = useState('');
  const [cacheStats, setCacheStats] = useState<AudioOfflineCacheStats>({
    totalFiles: 0,
    approxKB: 0,
    cachedSurahs: [],
  });
  const [downloadingSurah, setDownloadingSurah] = useState<{
    surahNumber: number;
    completed: number;
    total: number;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const refreshCacheStats = useCallback(async () => {
    const stats = await getAudioCacheStats();
    setCacheStats(stats);
  }, []);

  useEffect(() => {
    void refreshCacheStats();
  }, [refreshCacheStats]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const cachedSurahSetForCurrent = useMemo(() => {
    const map = new Map<number, { cachedAyahs: number; totalAyahs: number; complete: boolean }>();
    for (const item of cacheStats.cachedSurahs) {
      if (item.reciterId === selectedReciterId && item.bitrate === activeBitrate) {
        map.set(item.surahNumber, {
          cachedAyahs: item.cachedAyahs,
          totalAyahs: item.totalAyahs,
          complete: item.complete,
        });
      }
    }
    return map;
  }, [cacheStats.cachedSurahs, selectedReciterId, activeBitrate]);

  const [surahSummaries, setSurahSummaries] = useState<SurahSummary[]>([]);

  useEffect(() => {
    let active = true;
    void loadSurahIndex()
      .then((res) => {
        if (active) setSurahSummaries(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const surahSummaryMap = useMemo(() => {
    const map = new Map<number, SurahSummary>();
    for (const s of surahSummaries) map.set(s.number, s);
    return map;
  }, [surahSummaries]);

  const allSurahs = useMemo(
    () =>
      SURAH_NAMES_BN.map((meta, idx) => {
        const num = idx + 1;
        const summary = surahSummaryMap.get(num);
        return {
          number: num,
          nameBn: meta.nameBn,
          nameEn: summary?.nameEn ?? `Surah ${num}`,
          meaningBn: meta.meaningBn,
          meaningEn: summary?.meaningEn ?? '',
          ayahCount: CANONICAL_SURAH_AYAH_COUNTS[idx] ?? 0,
        };
      }),
    [surahSummaryMap]
  );

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return allSurahs;
    return allSurahs.filter(
      (s) =>
        String(s.number) === q ||
        s.nameBn.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.meaningBn.toLowerCase().includes(q) ||
        s.meaningEn.toLowerCase().includes(q)
    );
  }, [allSurahs, surahQuery]);

  const quickRegularSurahs = useMemo(() => {
    const seen = new Set<number>();
    const list: Array<{
      id: string;
      surahNumber: number;
      startAyah: number;
      titleBn: string;
      titleEn: string;
      timeLabelBn: string;
      timeLabelEn: string;
    }> = [];
    for (const item of FEATURED_REGULAR_SURAHS) {
      const start = item.startAyah ?? 1;
      if (seen.has(item.surahNumber) && start === 1) continue;
      seen.add(item.surahNumber);
      list.push({
        id: item.id,
        surahNumber: item.surahNumber,
        startAyah: start,
        titleBn: item.titleBn,
        titleEn: item.titleEn,
        timeLabelBn: item.whenToReadBn,
        timeLabelEn: item.whenToReadEn,
      });
    }
    return list.slice(0, 8);
  }, []);

  const handleDownloadSurah = async (surahNumber: number) => {
    if (downloadingSurah) return;
    const total = CANONICAL_SURAH_AYAH_COUNTS[surahNumber - 1] ?? 0;
    if (total <= 0) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setDownloadingSurah({ surahNumber, completed: 0, total });

    const result = await downloadSurahAudioOffline(
      selectedReciterId,
      activeBitrate,
      surahNumber,
      (completed, tot) => {
        setDownloadingSurah({ surahNumber, completed, total: tot });
      },
      controller.signal
    );

    abortRef.current = null;
    setDownloadingSurah(null);
    await refreshCacheStats();

    if (result.cancelled) {
      pushToast(
        locale === 'bn' ? 'ডাউনলোড বাতিল করা হয়েছে।' : 'Download cancelled.',
        'info'
      );
      return;
    }

    const meta = SURAH_NAMES_BN[surahNumber - 1];
    const summary = surahSummaryMap.get(surahNumber);
    if (result.downloaded === result.total) {
      pushToast(
        locale === 'bn'
          ? `${meta?.nameBn ?? `সূরা ${surahNumber}`} (${result.downloaded} আয়াত) অফলাইনের জন্য সংরক্ষিত হয়েছে।`
          : `Saved ${summary?.nameEn ?? `Surah ${surahNumber}`} (${result.downloaded} ayahs) offline.`,
        'success'
      );
    } else {
      pushToast(
        locale === 'bn'
          ? `${result.downloaded}/${result.total} আয়াত সংরক্ষিত হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করুন।`
          : `Saved ${result.downloaded}/${result.total} ayahs. Check your connection.`,
        'error'
      );
    }
  };

  const handleCancelDownload = () => {
    abortRef.current?.abort();
  };

  const handleDeleteCachedSurah = async (
    reciterId: VerifiedReciterId,
    bitrate: number,
    surahNumber: number
  ) => {
    await removeSurahAudioCache(reciterId, bitrate, surahNumber);
    await refreshCacheStats();
    pushToast(
      locale === 'bn' ? 'অফলাইন অডিও মুছে ফেলা হয়েছে।' : 'Offline audio removed.',
      'info'
    );
  };

  const handleDownloadEssentialsPack = async () => {
    if (downloadingSurah) return;
    // Short daily essential Surahs: Al-Fatiha (1), Al-Mulk (67), Al-Ikhlas (112), Al-Falaq (113), An-Nas (114)
    const essentials = [1, 67, 112, 113, 114];
    for (const num of essentials) {
      await handleDownloadSurah(num);
    }
  };

  const handleClearAllAudioCache = async () => {
    await clearAllOfflineAudioCache();
    await refreshCacheStats();
    pushToast(
      locale === 'bn' ? 'সকল অফলাইন অডিও ক্যাশ পরিষ্কার করা হয়েছে।' : 'All offline audio cache cleared.',
      'info'
    );
  };

  const repeatOptions: Array<{ id: AudioRepeatMode; bn: string; en: string }> = [
    { id: 'none', bn: 'বন্ধ', en: 'Off' },
    { id: 'ayah', bn: 'আয়াত', en: 'Ayah' },
    { id: 'surah', bn: 'সূরা', en: 'Surah' },
  ];

  const playingReciter = track ? getReciterById(track.reciterId) : activeReciter;

  return (
    <div className="space-y-6">
      {/* Compact Now Playing & Reciter Deck */}
      <section className="rounded-3xl bg-[#0B3D32] p-5 text-[#FAF8F2] sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#D8C289]">
              <span>{locale === 'bn' ? 'যাচাইকৃত ক্বারী ও তিলাওয়াত' : 'Verified Quran Recitation'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {track ? `${track.bitrate} kbps` : `${activeBitrate} kbps`}
              </span>
              {track?.fromOfflineCache && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{locale === 'bn' ? 'অফলাইন ক্যাশ থেকে চলছে' : 'Playing Offline'}</span>
                </>
              )}
            </div>

            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {track
                ? `${track.surahNumber}. ${locale === 'bn' ? track.surahNameBn : track.surahNameEn}`
                : locale === 'bn'
                ? 'কোরআন তিলাওয়াত স্টুডিও'
                : 'Quran Audio Player'}
            </h1>

            <p className="mt-1 text-xs text-[#D7E6E0] sm:text-sm">
              {locale === 'bn' ? playingReciter.nameBn : playingReciter.nameEn}
              {' · '}
              {track
                ? locale === 'bn'
                  ? `আয়াত ${track.ayahNumber} / ${track.totalAyahs}`
                  : `Ayah ${track.ayahNumber} / ${track.totalAyahs}`
                : locale === 'bn'
                ? 'আয়াত-ভিত্তিক নিখুঁত ফলো-অ্যালাং সিঙ্ক ও অফলাইন ডাউনলোড'
                : 'Exact per-ayah follow-along sync & offline caching'}
            </p>
          </div>

          {/* Primary Transport Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {track ? (
              <>
                <button
                  type="button"
                  onClick={prevAyah}
                  aria-label={locale === 'bn' ? 'পূর্ববর্তী আয়াত' : 'Previous ayah'}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FAF8F2] px-5 py-2.5 text-sm font-semibold text-[#0B3D32] hover:bg-white cursor-pointer"
                >
                  {isBuffering ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : isPlaying ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {isPlaying
                      ? locale === 'bn'
                        ? 'বিরতি'
                        : 'Pause'
                      : locale === 'bn'
                      ? 'চালু করুন'
                      : 'Play'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={nextAyah}
                  aria-label={locale === 'bn' ? 'পরবর্তী আয়াত' : 'Next ayah'}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => openSurah(track.surahNumber, track.ayahNumber)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[#D8C289]" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'রিডারে ফলো-অ্যালাং' : 'Follow in Reader'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => playSurahAyah(state.lastRead?.surahNumber ?? 1, state.lastRead?.ayahNumber ?? 1)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FAF8F2] px-5 py-2.5 text-sm font-semibold text-[#0B3D32] hover:bg-white cursor-pointer"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {state.lastRead
                      ? locale === 'bn'
                        ? `${state.lastRead.surahNameBn} শুনুন`
                        : `Play ${state.lastRead.surahNameEn}`
                      : locale === 'bn'
                      ? 'সূরা আল-ফাতিহা শুনুন'
                      : 'Play Al-Fatiha'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => playSurahAyah(67, 1)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 cursor-pointer"
                >
                  <Headphones className="h-4 w-4 text-[#D8C289]" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'সূরা আল-মুলক' : 'Play Al-Mulk'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Live Scrubber + Quick Sleep Timer when a track is loaded */}
        {track && (
          <div className="mt-4 space-y-2 border-t border-white/15 pt-4">
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.1}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={locale === 'bn' ? 'অডিও সময়' : 'Audio seek'}
              className="w-full accent-[#D8C289] cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums text-[#D7E6E0]">
              <span>{formatTime(currentTime)}</span>
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  {locale === 'bn'
                    ? `গতি ${audioPlaybackSpeed}x`
                    : `Speed ${audioPlaybackSpeed}x`}
                </span>
                {sleepTimerMode !== 'off' && (
                  <span className="text-[#EAD7A1]">
                    {locale === 'bn' ? 'স্লিপ টাইমার: ' : 'Sleep: '}
                    {sleepRemainingSec !== null
                      ? formatTime(sleepRemainingSec)
                      : locale === 'bn'
                      ? 'সূরা শেষে'
                      : 'End of Surah'}
                  </span>
                )}
              </div>
              <span>{formatTime(duration)}</span>
            </div>
            {error && <p className="text-xs text-[#F5B7B1]">{error}</p>}
          </div>
        )}
      </section>

      {/* Segmented Hub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={locale === 'bn' ? 'অডিও বিভাগ' : 'Audio sections'}
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1"
        >
          {(
            [
              { id: 'surahs', bn: 'সূরা ও প্লে-লিস্ট', en: 'Surahs & Quick Play' },
              { id: 'reciters', bn: `ক্বারী (${VERIFIED_RECITERS.length})`, en: `Reciters (${VERIFIED_RECITERS.length})` },
              {
                id: 'offline',
                bn: `অফলাইন ও সেটিংস (${cacheStats.cachedSurahs.length})`,
                en: `Offline & Settings (${cacheStats.cachedSurahs.length})`,
              },
            ] as Array<{ id: AudioHubTab; bn: string; en: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:text-sm ${
                tab === item.id
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              {locale === 'bn' ? item.bn : item.en}
            </button>
          ))}
        </div>

        {/* Active Download Progress Indicator */}
        {downloadingSurah && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3.5 py-2 text-xs font-medium text-[var(--brand-primary)]">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {locale === 'bn'
                ? `ডাউনলোড হচ্ছে: সূরা ${downloadingSurah.surahNumber} (${downloadingSurah.completed}/${downloadingSurah.total})`
                : `Caching Surah ${downloadingSurah.surahNumber} (${downloadingSurah.completed}/${downloadingSurah.total})`}
            </span>
            <button
              type="button"
              onClick={handleCancelDownload}
              aria-label={locale === 'bn' ? 'বাতিল করুন' : 'Cancel download'}
              className="rounded-md p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: Surahs & Quick Play */}
      {tab === 'surahs' && (
        <div className="space-y-6">
          {/* Quick Play Important & Regular Surahs */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn' ? 'নিয়মিত ও ফজিলতপূর্ণ সূরা শুনুন' : 'Quick Play Regular Surahs'}
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                {locale === 'bn' ? activeReciter.nameBn : activeReciter.nameEn}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quickRegularSurahs.map((item) => {
                const isCurrent =
                  track?.surahNumber === item.surahNumber &&
                  (item.startAyah === 1 || track.ayahNumber === item.startAyah);
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                      isCurrent
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/50'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {locale === 'bn' ? item.timeLabelBn : item.timeLabelEn}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[var(--text-main)]">
                        {locale === 'bn' ? item.titleBn : item.titleEn}
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playSurahAyah(item.surahNumber, item.startAyah)}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] cursor-pointer"
                      >
                        {isCurrent && isPlaying ? (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isCurrent && isPlaying
                            ? locale === 'bn'
                              ? 'বিরতি'
                              : 'Pause'
                            : locale === 'bn'
                            ? 'শুনুন'
                            : 'Play'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openSurah(item.surahNumber, item.startAyah)}
                        title={locale === 'bn' ? 'রিডারে খুলুন' : 'Open in Reader'}
                        aria-label={locale === 'bn' ? 'রিডারে খুলুন' : 'Open in Reader'}
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
                      >
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* All 114 Surahs Audio Index */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'সকল ১১৪ সূরার অডিও তালিকা' : 'All 114 Surahs Audio Library'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? 'যেকোনো সূরা সরাসরি শুনুন অথবা অফলাইনে সংরক্ষণ করুন।'
                    : 'Stream any Surah ayah-by-ayah or save it locally for offline playback.'}
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={surahQuery}
                  onChange={(e) => setSurahQuery(e.target.value)}
                  placeholder={locale === 'bn' ? 'সূরা খুঁজুন (নাম বা নম্বর)...' : 'Filter Surah by name or number...'}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredSurahs.map((s) => {
                const isCurrent = track?.surahNumber === s.number;
                const cached = cachedSurahSetForCurrent.get(s.number);
                const isDownloadingThis = downloadingSurah?.surahNumber === s.number;

                return (
                  <div
                    key={s.number}
                    className={`flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 ${
                      isCurrent ? 'bg-[var(--brand-soft)]/35 -mx-3 px-3 rounded-xl' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => playSurahAyah(s.number, 1)}
                        aria-label={
                          isCurrent && isPlaying
                            ? locale === 'bn'
                              ? 'বিরতি'
                              : 'Pause'
                            : locale === 'bn'
                            ? `${s.nameBn} শুনুন`
                            : `Play ${s.nameEn}`
                        }
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                        }`}
                      >
                        {isCurrent && isPlaying ? (
                          <Pause className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--text-main)]">
                          <span className="tabular-nums text-[var(--text-muted)] mr-1.5">
                            {s.number}.
                          </span>
                          {locale === 'bn' ? s.nameBn : s.nameEn}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <span>{s.meaningBn}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {s.ayahCount} {locale === 'bn' ? 'আয়াত' : 'Ayahs'}
                          </span>
                          {cached?.complete && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[var(--status-success)] font-medium">
                                {locale === 'bn' ? 'অফলাইনে সংরক্ষিত' : 'Saved Offline'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openSurah(s.number, 1)}
                        title={locale === 'bn' ? 'পড়ুন' : 'Read Surah'}
                        aria-label={locale === 'bn' ? 'পড়ুন' : 'Read Surah'}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
                      >
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {cached?.complete ? (
                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteCachedSurah(selectedReciterId, activeBitrate, s.number)
                          }
                          title={locale === 'bn' ? 'অফলাইন ক্যাশ সরান' : 'Remove offline copy'}
                          aria-label={locale === 'bn' ? 'অফলাইন ক্যাশ সরান' : 'Remove offline copy'}
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--status-success)] hover:border-[var(--status-error)] hover:text-[var(--status-error)] cursor-pointer"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={Boolean(downloadingSurah)}
                          onClick={() => void handleDownloadSurah(s.number)}
                          title={locale === 'bn' ? 'অফলাইনে ডাউনলোড করুন' : 'Save Surah offline'}
                          aria-label={locale === 'bn' ? 'অফলাইনে ডাউনলোড করুন' : 'Save Surah offline'}
                          className="flex h-10 min-w-[40px] items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] disabled:opacity-50 cursor-pointer"
                        >
                          {isDownloadingThis ? (
                            <span className="tabular-nums text-[11px] font-semibold text-[var(--brand-primary)]">
                              {downloadingSurah.completed}/{downloadingSurah.total}
                            </span>
                          ) : (
                            <CloudDownload className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* TAB 2: Verified Reciters Catalog */}
      {tab === 'reciters' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {VERIFIED_RECITERS.map((reciter) => {
            const selected = selectedReciterId === reciter.id;
            const bitrate = resolveReciterBitrate(reciter.id, audioLowDataMode);
            return (
              <SurfaceCard
                key={reciter.id}
                className={`flex flex-col justify-between gap-4 ${
                  selected ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/40' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-[var(--text-main)]">
                        {locale === 'bn' ? reciter.nameBn : reciter.nameEn}
                      </h2>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic-quran mt-0.5 text-lg text-[var(--brand-primary)]"
                      >
                        {reciter.nameArabic}
                      </p>
                    </div>
                    {selected && (
                      <span className="shrink-0 text-xs font-semibold text-[var(--brand-primary)]">
                        {locale === 'bn' ? 'নির্বাচিত' : 'Selected'}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span>{locale === 'bn' ? reciter.styleBn : reciter.styleEn}</span>
                    <span aria-hidden="true">·</span>
                    <span>{locale === 'bn' ? reciter.originBn : reciter.originEn}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{reciter.supportedBitrates.join(' / ')} kbps</span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {locale === 'bn' ? reciter.licenseNoteBn : reciter.licenseNoteEn}
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <Button
                    variant={selected ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => selectReciter(reciter.id)}
                  >
                    {selected ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'bn' ? 'সক্রিয় ক্বারী' : 'Active Reciter'}</span>
                      </>
                    ) : (
                      <span>{locale === 'bn' ? 'নির্বাচন করুন' : 'Select Reciter'}</span>
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => playSurahAyah(1, 1, reciter.id)}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {locale === 'bn'
                        ? `নমুনা শুনুন (${bitrate}k)`
                        : `Preview (${bitrate}k)`}
                    </span>
                  </Button>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {/* TAB 3: Offline Downloads, Sleep Timer & Audio Settings */}
      {tab === 'offline' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Playback Preferences & Sleep Timer */}
          <SurfaceCard className="space-y-6 lg:col-span-6">
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'প্লেব্যাক ও স্লিপ টাইমার' : 'Playback & Sleep Timer'}
            </h2>

            {/* Sleep Timer */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-main)]">
                  <Moon className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'স্লিপ টাইমার' : 'Sleep Timer'}</span>
                </span>
                {sleepRemainingSec !== null && (
                  <span className="tabular-nums text-xs font-semibold text-[var(--brand-primary)]">
                    {formatTime(sleepRemainingSec)}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SLEEP_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSleepTimer(opt.id)}
                    className={`min-h-[42px] rounded-xl border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      sleepTimerMode === opt.id
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {locale === 'bn' ? opt.bn : opt.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Repeat Mode */}
            <div>
              <span className="mb-2 block text-sm font-medium text-[var(--text-main)]">
                {locale === 'bn' ? 'পুনরাবৃত্তি মোড (হিফজ ও মশক)' : 'Repeat Mode'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {repeatOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updatePreferences({ audioRepeatMode: opt.id })}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                      audioRepeatMode === opt.id
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {opt.id === 'ayah' ? (
                      <Repeat1 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{locale === 'bn' ? opt.bn : opt.en}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Playback Speed */}
            <div>
              <span className="mb-2 block text-sm font-medium text-[var(--text-main)]">
                {locale === 'bn' ? 'তিলাওয়াতের গতি' : 'Playback Speed'}
              </span>
              <div className="grid grid-cols-4 gap-2">
                {SPEED_OPTIONS.map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => updatePreferences({ audioPlaybackSpeed: speed })}
                    className={`tabular-nums min-h-[42px] rounded-xl border px-3 text-sm font-medium transition-colors cursor-pointer ${
                      audioPlaybackSpeed === speed
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle Switches */}
            <div className="space-y-4 border-t border-[var(--border-subtle)] pt-4">
              {[
                {
                  checked: audioLowDataMode,
                  onToggle: () => updatePreferences({ audioLowDataMode: !audioLowDataMode }),
                  titleBn: 'কম-ডেটা অডিও মোড (৬৪ kbps)',
                  titleEn: 'Low-Data Audio Mode (64 kbps)',
                  descBn: 'মোবাইল ডেটা সাশ্রয়ের জন্য সমর্থিত ক্বারীদের ৬৪ kbps স্ট্রিম বেছে নেয়।',
                  descEn: 'Selects 64 kbps streams where supported to save mobile data.',
                },
                {
                  checked: audioAutoAdvance,
                  onToggle: () => updatePreferences({ audioAutoAdvance: !audioAutoAdvance }),
                  titleBn: 'পরবর্তী সূরায় স্বয়ংক্রিয়ভাবে যান',
                  titleEn: 'Auto-Advance to Next Surah',
                  descBn: 'একটি সূরা শেষ হলে স্বয়ংক্রিয়ভাবে পরবর্তী সূরা চালু হবে।',
                  descEn: 'Automatically continues to the next Surah when the current Surah finishes.',
                },
                {
                  checked: audioFollowAlongScroll,
                  onToggle: () =>
                    updatePreferences({ audioFollowAlongScroll: !audioFollowAlongScroll }),
                  titleBn: 'রিডারে অটো-স্ক্রল ফলো-অ্যালাং',
                  titleEn: 'Auto-Scroll Follow-Along in Reader',
                  descBn: 'তিলাওয়াত চলার সময় কোরআন রিডারে সক্রিয় আয়াতটি স্বয়ংক্রিয়ভাবে সামনে রাখবে।',
                  descEn: 'Smoothly scrolls the active ayah into view while listening in Quran Reader.',
                },
              ].map((item) => (
                <div key={item.titleEn} className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-[var(--text-main)]">
                      {locale === 'bn' ? item.titleBn : item.titleEn}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {locale === 'bn' ? item.descBn : item.descEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.checked}
                    onClick={item.onToggle}
                    className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      item.checked ? 'bg-[var(--brand-primary)]' : 'bg-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                        item.checked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </SurfaceCard>

          {/* Offline Audio Storage & Provenance */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            <SurfaceCard className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'অফলাইন অডিও ম্যানেজার' : 'Offline Audio Downloads'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {locale === 'bn'
                      ? 'ডাউনলোড করা সূরাগুলো এই ডিভাইসের লোকাল ক্যাশে সংরক্ষিত থাকে এবং ইন্টারনেট ছাড়াই শোনা যায়।'
                      : 'Downloaded Surahs stay cached locally on this device and play cleanly without internet.'}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-right shrink-0">
                  <div className="tabular-nums text-sm font-bold text-[var(--brand-primary)]">
                    {formatStorageSize(cacheStats.approxKB)}
                  </div>
                  <div className="tabular-nums text-[11px] text-[var(--text-muted)]">
                    {cacheStats.totalFiles} {locale === 'bn' ? 'আয়াত ফাইল' : 'ayah files'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  size="sm"
                  disabled={Boolean(downloadingSurah)}
                  onClick={() => void handleDownloadEssentialsPack()}
                >
                  <CloudDownload className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {locale === 'bn'
                      ? 'প্রয়োজনীয় ৫ সূরা সেভ করুন (ফাতিহা, মুলক, ৩ কুল)'
                      : 'Save 5 Essential Surahs Offline'}
                  </span>
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={cacheStats.totalFiles === 0 || Boolean(downloadingSurah)}
                  onClick={() => void handleClearAllAudioCache()}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'সব অডিও মুছুন' : 'Clear Audio Cache'}</span>
                </Button>
              </div>

              {cacheStats.cachedSurahs.length > 0 ? (
                <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
                  {cacheStats.cachedSurahs.map((entry) => {
                    const meta = SURAH_NAMES_BN[entry.surahNumber - 1];
                    const summary = surahSummaryMap.get(entry.surahNumber);
                    const rec = getReciterById(entry.reciterId);
                    return (
                      <li
                        key={`${entry.reciterId}-${entry.bitrate}-${entry.surahNumber}`}
                        className="flex items-center justify-between gap-2 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[var(--text-main)] truncate">
                            {entry.surahNumber}.{' '}
                            {locale === 'bn'
                              ? meta?.nameBn ?? `সূরা ${entry.surahNumber}`
                              : summary?.nameEn ?? `Surah ${entry.surahNumber}`}
                          </div>
                          <div className="text-[var(--text-muted)] truncate">
                            {locale === 'bn' ? rec.nameBn : rec.nameEn} · {entry.bitrate}k ·{' '}
                            <span className="tabular-nums">
                              {entry.cachedAyahs}/{entry.totalAyahs}{' '}
                              {locale === 'bn' ? 'আয়াত' : 'ayahs'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => playSurahAyah(entry.surahNumber, 1, entry.reciterId)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)] cursor-pointer"
                            aria-label={locale === 'bn' ? 'শুনুন' : 'Play'}
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleDeleteCachedSurah(
                                entry.reciterId,
                                entry.bitrate,
                                entry.surahNumber
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] cursor-pointer"
                            aria-label={locale === 'bn' ? 'মুছুন' : 'Delete'}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? 'এখনো কোনো সূরা অফলাইনে ডাউনলোড করা হয়নি। উপরের বাটন থেকে অথবা সূরা তালিকা থেকে ডাউনলোড করুন।'
                    : 'No Surahs saved offline yet. Use the button above or the Surah list to save audio locally.'}
                </p>
              )}
            </SurfaceCard>

            {/* Verified Audio Integrity Card */}
            <SurfaceCard>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  {locale === 'bn'
                    ? 'আয়াত-ভিত্তিক নিখুঁত সিঙ্ক ও যাচাইকৃত উৎস'
                    : 'Verified Reciters & Exact Ayah Sync'}
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'প্রতিটি আয়াতের জন্য আলাদা বিশুদ্ধ তিলাওয়াত অডিও (১–৬,২৩৬) বাজানো হয়, ফলে রিডারে হাইলাইট করা আয়াতটি সর্বদা চলমান তিলাওয়াতের সাথে নিখুঁতভাবে মিলে থাকে।'
                  : 'Each ayah plays its exact verse recording (1–6,236), ensuring follow-along highlighting always stays accurately synced with the recitation.'}
              </p>
              <div className="mt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate({ tab: 'more', sub: 'provenance' })}
                >
                  {locale === 'bn' ? 'কনটেন্ট উৎস ও লাইসেন্স দেখুন' : 'View Content Provenance'}
                </Button>
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}
    </div>
  );
}

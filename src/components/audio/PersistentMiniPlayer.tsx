import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Loader2,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAudioPlayer, type SleepTimerMode } from '../../context/AudioPlayerContext';
import { getReciterById } from '../../shared/audioCatalog';
import type { AudioRepeatMode } from '../../shared/validation';

const SPEED_CYCLE = [0.75, 1, 1.25, 1.5] as const;

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function PersistentMiniPlayer() {
  const { locale, state, updatePreferences, openSurah, navigate } = useApp();
  const {
    track,
    isPlaying,
    isBuffering,
    error,
    currentTime,
    duration,
    sleepTimerMode,
    sleepRemainingSec,
    togglePlayPause,
    nextAyah,
    prevAyah,
    seekTo,
    stopAndClose,
    setSleepTimer,
  } = useAudioPlayer();

  const [expanded, setExpanded] = useState(false);

  if (!track) return null;

  const reciter = getReciterById(track.reciterId);
  const { audioPlaybackSpeed, audioRepeatMode } = state.preferences;

  const cycleRepeat = () => {
    const order: AudioRepeatMode[] = ['none', 'ayah', 'surah'];
    const next = order[(order.indexOf(audioRepeatMode) + 1) % order.length];
    updatePreferences({ audioRepeatMode: next });
  };

  const cycleSpeed = () => {
    const idx = SPEED_CYCLE.indexOf(audioPlaybackSpeed as (typeof SPEED_CYCLE)[number]);
    const next = SPEED_CYCLE[(idx + 1) % SPEED_CYCLE.length];
    updatePreferences({ audioPlaybackSpeed: next });
  };

  const sleepModes: Array<{ id: SleepTimerMode; bn: string; en: string }> = [
    { id: 'off', bn: 'বন্ধ', en: 'Off' },
    { id: '10m', bn: '১০ মি.', en: '10m' },
    { id: '15m', bn: '১৫ মি.', en: '15m' },
    { id: '30m', bn: '৩০ মি.', en: '30m' },
    { id: 'end_of_surah', bn: 'সূরা শেষে', en: 'End Surah' },
  ];

  const ayahPercent =
    track.totalAyahs > 0 ? Math.min(100, Math.round((track.ayahNumber / track.totalAyahs) * 100)) : 0;

  return (
    <aside
      aria-label={locale === 'bn' ? 'তিলাওয়াত প্লেয়ার' : 'Recitation player'}
      className="fixed bottom-[64px] left-0 right-0 z-30 border-t border-[var(--border-strong)] bg-[var(--bg-surface)]/98 shadow-lg backdrop-blur-md lg:bottom-5 lg:left-auto lg:right-6 lg:w-[430px] lg:rounded-2xl lg:border"
    >
      {/* Thin Surah Ayah Progress Strip */}
      <div className="h-0.5 w-full bg-[var(--border-subtle)] lg:rounded-t-2xl overflow-hidden">
        <div
          className="h-full bg-[var(--brand-primary)] transition-[width] duration-200"
          style={{ width: `${ayahPercent}%` }}
        />
      </div>

      {/* Compact Primary Row */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4">
        <button
          type="button"
          onClick={() => openSurah(track.surahNumber, track.ayahNumber)}
          className="min-w-0 flex-1 text-left cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-main)] truncate">
            <span className="truncate">
              {track.surahNumber}. {locale === 'bn' ? track.surahNameBn : track.surahNameEn}
            </span>
            <span className="tabular-nums shrink-0 text-xs font-medium text-[var(--brand-primary)]">
              {track.surahNumber}:{track.ayahNumber}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] truncate">
            <span className="truncate">{locale === 'bn' ? reciter.nameBn : reciter.nameEn}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{track.bitrate} kbps</span>
            {track.fromOfflineCache && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0 text-[var(--status-success)]">
                  {locale === 'bn' ? 'অফলাইন' : 'Offline'}
                </span>
              </>
            )}
            {sleepTimerMode !== 'off' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums shrink-0 text-[var(--accent-gold)]">
                  {sleepRemainingSec !== null
                    ? formatCountdown(sleepRemainingSec)
                    : locale === 'bn'
                    ? 'সূরা শেষে'
                    : 'End Surah'}
                </span>
              </>
            )}
          </div>
        </button>

        {/* Core Playback Transport */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={prevAyah}
            aria-label={locale === 'bn' ? 'পূর্ববর্তী আয়াত' : 'Previous ayah'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={
              isPlaying
                ? locale === 'bn'
                  ? 'বিরতি'
                  : 'Pause'
                : locale === 'bn'
                ? 'চালু করুন'
                : 'Play'
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)] cursor-pointer"
          >
            {isBuffering ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={nextAyah}
            aria-label={locale === 'bn' ? 'পরবর্তী আয়াত' : 'Next ayah'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={locale === 'bn' ? 'আরও কন্ট্রোল' : 'More controls'}
            className="flex h-10 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={stopAndClose}
            aria-label={locale === 'bn' ? 'প্লেয়ার বন্ধ করুন' : 'Close player'}
            className="flex h-10 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--status-error)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Error Strip */}
      {error && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--status-error-soft)] px-4 py-1.5 text-xs text-[var(--status-error)]">
          {error}
        </div>
      )}

      {/* Expandable Seek, Speed, Repeat & Sleep Timer Drawer */}
      {expanded && (
        <div className="space-y-3 border-t border-[var(--border-subtle)] px-4 py-3">
          {/* Ayah Scrubber */}
          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.1}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={locale === 'bn' ? 'আয়াত অডিও পজিশন' : 'Ayah audio position'}
              className="w-full accent-[var(--brand-primary)] cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] tabular-nums text-[var(--text-muted)]">
              <span>{formatAudioTime(currentTime)}</span>
              <span>
                {locale === 'bn'
                  ? `আয়াত ${track.ayahNumber} / ${track.totalAyahs}`
                  : `Ayah ${track.ayahNumber} / ${track.totalAyahs}`}
              </span>
              <span>{formatAudioTime(duration)}</span>
            </div>
          </div>

          {/* Quick Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleSpeed}
                className="tabular-nums min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--brand-primary)] cursor-pointer"
              >
                {audioPlaybackSpeed}x
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-xs font-medium cursor-pointer ${
                  audioRepeatMode !== 'none'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {audioRepeatMode === 'ayah' ? (
                  <Repeat1 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {audioRepeatMode === 'ayah'
                    ? locale === 'bn'
                      ? 'আয়াত পুনরাবৃত্তি'
                      : 'Repeat Ayah'
                    : audioRepeatMode === 'surah'
                    ? locale === 'bn'
                      ? 'সূরা পুনরাবৃত্তি'
                      : 'Repeat Surah'
                    : locale === 'bn'
                    ? 'পুনরাবৃত্তি বন্ধ'
                    : 'Repeat Off'}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openSurah(track.surahNumber, track.ayahNumber)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--brand-primary)] cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>{locale === 'bn' ? 'রিডার' : 'Reader'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ tab: 'audio' })}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] cursor-pointer"
              >
                {locale === 'bn' ? 'অডিও হাব' : 'Audio Hub'}
              </button>
            </div>
          </div>

          {/* Sleep Timer Quick Row */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] mr-1">
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'bn' ? 'স্লিপ টাইমার:' : 'Sleep:'}</span>
            </span>
            {sleepModes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSleepTimer(m.id)}
                className={`min-h-[30px] rounded-lg px-2 text-[11px] font-medium transition-colors cursor-pointer ${
                  sleepTimerMode === m.id
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {locale === 'bn' ? m.bn : m.en}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

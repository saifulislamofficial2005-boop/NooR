import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  CloudDownload,
  Info,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';
import {
  FEATURED_REGULAR_SURAHS,
  getCurrentRecommendedWindow,
  type FeaturedSurahItem,
  type RecitationTimeSlot,
} from '../../shared/featuredSurahs';
import { getTodayDateKey } from '../../state/guestStore';
import { prefetchSurahsForOffline } from '../../state/quranOfflineCache';
import { Button, SurfaceCard } from '../ui/Primitives';

type FilterSlot = 'now' | 'morning' | 'night' | 'friday' | 'all';

export function RegularSurahsSection({ compact = false }: { compact?: boolean }) {
  const {
    locale,
    state,
    openSurah,
    openQuranTab,
    toggleRegularSurahToday,
    pushToast,
  } = useApp();
  const { track, isPlaying, playSurahAyah } = useAudioPlayer();

  const [filter, setFilter] = useState<FilterSlot>('now');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [cachingOffline, setCachingOffline] = useState(false);

  const windowInfo = useMemo(() => getCurrentRecommendedWindow(), []);
  const today = getTodayDateKey();
  const doneToday = state.regularSurahLogs[today] ?? [];

  const filteredItems: readonly FeaturedSurahItem[] = useMemo(() => {
    if (filter === 'now') return windowInfo.recommended;
    if (filter === 'all') return FEATURED_REGULAR_SURAHS;
    return FEATURED_REGULAR_SURAHS.filter((item) =>
      item.recommendedSlots.includes(filter as RecitationTimeSlot)
    );
  }, [filter, windowInfo]);

  const handleSaveOffline = async () => {
    setCachingOffline(true);
    const uniqueSurahs = Array.from(
      new Set(FEATURED_REGULAR_SURAHS.map((s) => s.surahNumber).concat([114]))
    );
    const count = await prefetchSurahsForOffline(uniqueSurahs);
    setCachingOffline(false);
    pushToast(
      locale === 'bn'
        ? `${count}টি নিয়মিত সূরা অফলাইন পাঠের জন্য সংরক্ষিত হয়েছে।`
        : `${count} regular surahs saved for offline reading.`,
      count > 0 ? 'success' : 'error'
    );
  };

  if (compact) {
    const topItems = windowInfo.recommended.slice(0, 4);
    return (
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              {windowInfo.slot === 'night' ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{locale === 'bn' ? windowInfo.labelBn : windowInfo.labelEn}</span>
            </div>
            <h2 className="mt-1 text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'এখন পড়ার নিয়মিত ও ফজিলতপূর্ণ সূরা' : 'Recommended Regular Surahs Now'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn' ? windowInfo.guidanceBn : windowInfo.guidanceEn}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => openQuranTab('regular')}>
            <span>{locale === 'bn' ? 'সব সূরা ও ফজিলত' : 'All & Virtues'}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {topItems.map((item) => {
            const isDone = doneToday.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3"
              >
                <button
                  type="button"
                  onClick={() => openSurah(item.surahNumber, item.startAyah, item.endAyah)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--text-main)] hover:text-[var(--brand-primary)]">
                      {locale === 'bn' ? item.titleBn : item.titleEn}
                    </span>
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic-quran shrink-0 text-base leading-none text-[var(--brand-primary)]"
                    >
                      {item.titleArabic}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                    {locale === 'bn' ? item.whenToReadBn : item.whenToReadEn}
                  </p>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => playSurahAyah(item.surahNumber, item.startAyah ?? 1)}
                    aria-label={locale === 'bn' ? 'তিলাওয়াত শুনুন' : 'Listen recitation'}
                    title={locale === 'bn' ? 'তিলাওয়াত শুনুন' : 'Listen recitation'}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      track?.surahNumber === item.surahNumber && isPlaying
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    {track?.surahNumber === item.surahNumber && isPlaying ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleRegularSurahToday(item.id)}
                    aria-pressed={isDone}
                    aria-label={locale === 'bn' ? 'আজ পড়া হয়েছে চিহ্নিত করুন' : 'Mark read today'}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      isDone
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </SurfaceCard>
    );
  }

  const filterTabs: Array<{ id: FilterSlot; labelBn: string; labelEn: string }> = [
    { id: 'now', labelBn: 'এখনকার সময়', labelEn: 'Right Now' },
    { id: 'morning', labelBn: 'সকাল / ফজর', labelEn: 'Morning' },
    { id: 'night', labelBn: 'রাত / ঘুমের আগে', labelEn: 'Night / Sleep' },
    { id: 'friday', labelBn: 'জুমা (শুক্রবার)', labelEn: 'Friday' },
    { id: 'all', labelBn: 'সকল নিয়মিত', labelEn: 'All Regular' },
  ];

  return (
    <div className="space-y-5">
      {/* Live Time-of-Day Advisory Bar */}
      <SurfaceCard className="bg-[var(--brand-soft)] border-[var(--border-subtle)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locale === 'bn' ? windowInfo.labelBn : windowInfo.labelEn}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-main)]">
              {locale === 'bn' ? windowInfo.guidanceBn : windowInfo.guidanceEn}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={cachingOffline}
            onClick={() => void handleSaveOffline()}
          >
            <CloudDownload className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>
              {cachingOffline
                ? locale === 'bn'
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : locale === 'bn'
                ? 'অফলাইনে সেভ করুন'
                : 'Save Offline'}
            </span>
          </Button>
        </div>
      </SurfaceCard>

      {/* Time Slot Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              {locale === 'bn' ? tab.labelBn : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Regular Surahs List with Fazilat & Authentic References */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredItems.map((item) => {
          const isDone = doneToday.includes(item.id);
          const isExpanded = expandedId === item.id;
          return (
            <SurfaceCard key={item.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[var(--text-main)]">
                      {locale === 'bn' ? item.titleBn : item.titleEn}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {locale === 'bn'
                        ? `সূরা ${item.surahNumber}${item.startAyah ? ` · আয়াত ${item.startAyah}${item.endAyah && item.endAyah !== item.startAyah ? `–${item.endAyah}` : ''}` : ''} · আনুমানিক ${item.estimatedMinutes} মিনিট`
                        : `Surah ${item.surahNumber}${item.startAyah ? ` · Ayah ${item.startAyah}${item.endAyah && item.endAyah !== item.startAyah ? `–${item.endAyah}` : ''}` : ''} · ~${item.estimatedMinutes} min`}
                    </p>
                  </div>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-quran shrink-0 text-xl leading-none text-[var(--brand-primary)]"
                  >
                    {item.titleArabic}
                  </span>
                </div>

                {/* When to Read */}
                <div className="mt-3 flex items-start gap-2 text-xs text-[var(--text-main)]">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>
                    <strong>{locale === 'bn' ? 'পড়ার সময়: ' : 'When to read: '}</strong>
                    {locale === 'bn' ? item.whenToReadBn : item.whenToReadEn}
                  </span>
                </div>

                {/* Fazilat Summary */}
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'bn' ? item.virtueSummaryBn : item.virtueSummaryEn}
                </p>

                {/* Reference & Scholarly Transparency Toggle */}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)] hover:underline cursor-pointer"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isExpanded
                        ? locale === 'bn'
                          ? 'হাদিস রেফারেন্স লুকান'
                          : 'Hide Reference & Grading Note'
                        : locale === 'bn'
                        ? 'হাদিস রেফারেন্স ও যাচাই নোট দেখুন'
                        : 'View Hadith Reference & Grading Note'}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="mt-2 space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                      <p className="font-medium text-[var(--text-main)]">
                        {locale === 'bn' ? 'রেফারেন্স: ' : 'Reference: '}
                        <span className="font-normal text-[var(--text-secondary)]">
                          {locale === 'bn' ? item.referenceBn : item.referenceEn}
                        </span>
                      </p>
                      <p className="text-[var(--text-muted)]">
                        {locale === 'bn' ? item.authenticityNoteBn : item.authenticityNoteEn}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
                <button
                  type="button"
                  onClick={() => toggleRegularSurahToday(item.id)}
                  aria-pressed={isDone}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isDone
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isDone
                      ? locale === 'bn'
                        ? 'আজ পড়া হয়েছে'
                        : 'Read Today'
                      : locale === 'bn'
                      ? 'পড়া সম্পন্ন চিহ্নিত করুন'
                      : 'Mark Done Today'}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => playSurahAyah(item.surahNumber, item.startAyah ?? 1)}
                  >
                    {track?.surahNumber === item.surahNumber && isPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {track?.surahNumber === item.surahNumber && isPlaying
                        ? locale === 'bn'
                          ? 'বিরতি'
                          : 'Pause'
                        : locale === 'bn'
                        ? 'শুনুন'
                        : 'Listen'}
                    </span>
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => openSurah(item.surahNumber, item.startAyah, item.endAyah)}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === 'bn' ? 'পড়ুন' : 'Read'}</span>
                  </Button>
                </div>
              </div>
            </SurfaceCard>
          );
        })}
      </div>

      {/* Scholarly Transparency Footer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-muted)]">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
        <p className="leading-relaxed">
          {locale === 'bn'
            ? 'স্বচ্ছতা নোট: প্রতিটি সূরার ফজিলতে নির্ভরযোগ্য হাদিসের সূত্র উল্লেখ করা হয়েছে এবং যেসব বর্ণনার সনদ নিয়ে মুহাদ্দিসগণের মতভেদ আছে, তা স্পষ্টভাবে জানানো হয়েছে।'
            : 'Integrity Note: Every surah virtue lists its attributed hadith reference, and any narration with scholarly grading discussion is transparently disclosed.'}
        </p>
      </div>
    </div>
  );
}

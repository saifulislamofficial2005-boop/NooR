import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Gauge,
  LayoutList,
  Mic,
  Pause,
  Play,
  Repeat1,
  ScrollText,
  SlidersHorizontal,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAudioPlayer } from '../../context/AudioPlayerContext';
import { getReciterById } from '../../shared/audioCatalog';
import { getJuzTraditionalName } from '../../shared/juzNames';
import {
  transliterateArabicToBengali,
  transliterateArabicToLatin,
} from '../../shared/arabicTransliteration';
import type {
  AyahWithSurahMeta,
  JuzDetailResponse,
  MushafPageResponse,
  QuranAyah,
  SurahDetailResponse,
  TranslationEditionId,
} from '../../shared/quranTypes';
import type {
  MushafLayoutMode,
  MushafPaperTone,
  QuranReadingMode,
} from '../../shared/validation';
import {
  loadJuzDetail,
  loadMushafPage,
  loadSurahDetail,
} from '../../state/quranOfflineCache';
import { Button, StateCard, SurfaceCard } from '../ui/Primitives';

interface ReaderProps {
  mode: 'surah' | 'juz' | 'page';
  targetNumber: number;
  highlightStartAyah?: number;
  highlightEndAyah?: number;
}

const EDITION_LABELS: Record<TranslationEditionId, { bn: string; en: string }> = {
  'bn.bengali': { bn: 'মাওলানা মুহিউদ্দীন খান (বাংলা)', en: 'Muhiuddin Khan (Bengali)' },
  'bn.hoque': { bn: 'ড. জহুরুল হক (বাংলা)', en: 'Zohurul Hoque (Bengali)' },
  'en.sahih': { bn: 'সহিহ ইন্টারন্যাশনাল (English)', en: 'Saheeh International (English)' },
};

function toArabicIndicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

/**
 * Computes traditional Quran Manzil (1..7) from canonical Surah number.
 */
function getManzilForSurah(surahNumber: number): number {
  if (surahNumber <= 4) return 1;
  if (surahNumber <= 9) return 2;
  if (surahNumber <= 16) return 3;
  if (surahNumber <= 25) return 4;
  if (surahNumber <= 36) return 5;
  if (surahNumber <= 49) return 6;
  return 7;
}

const PAPER_STYLES: Record<
  MushafPaperTone,
  {
    bg: string;
    ink: string;
    muted: string;
    frameOuter: string;
    frameInner: string;
    ruleColor: string;
    labelBn: string;
    labelEn: string;
  }
> = {
  ivory: {
    bg: '#FBF8EE',
    ink: '#131A17',
    muted: '#53625C',
    frameOuter: '#1F2C26',
    frameInner: '#B89242',
    ruleColor: 'rgba(23, 35, 31, 0.24)',
    labelBn: 'নূরানী ক্রিম',
    labelEn: 'Noorani Cream',
  },
  white: {
    bg: '#FFFFFF',
    ink: '#0F1512',
    muted: '#57645F',
    frameOuter: '#1E2421',
    frameInner: '#145A46',
    ruleColor: 'rgba(20, 26, 23, 0.26)',
    labelBn: 'সাদা কাগজ',
    labelEn: 'Crisp White',
  },
  sepia: {
    bg: '#F3E9D2',
    ink: '#261D12',
    muted: '#6B5A43',
    frameOuter: '#5E4627',
    frameInner: '#B48836',
    ruleColor: 'rgba(94, 70, 39, 0.28)',
    labelBn: 'সেপিয়া (চোখ-আরাম)',
    labelEn: 'Warm Sepia',
  },
  dark: {
    bg: '#101C18',
    ink: '#EFF5F2',
    muted: '#9AB0A7',
    frameOuter: '#2F5246',
    frameInner: '#C49A45',
    ruleColor: 'rgba(180, 204, 195, 0.22)',
    labelBn: 'রাতের মোড',
    labelEn: 'Night Ink',
  },
};

export function QuranReaderSurface({
  mode,
  targetNumber,
  highlightStartAyah,
  highlightEndAyah,
}: ReaderProps) {
  const {
    locale,
    state,
    navigate,
    openQuranTab,
    openSurah,
    openJuz,
    openMushafPage,
    updatePreferences,
    setLastRead,
    upsertBookmark,
    removeBookmark,
    pushToast,
  } = useApp();
  const {
    track,
    isPlaying,
    playSurahAyah,
    togglePlayPause,
    isAyahActive,
  } = useAudioPlayer();

  const {
    arabicFontSize,
    translationFontSize,
    readingMode,
    quranScriptStyle,
    mushafLayout,
    mushafPaperTone,
    translationEdition,
    showQuranArabic,
    showQuranBanglaPronunciation,
    showQuranLatinTransliteration,
    showQuranBanglaTranslation,
    showSecondaryEnglish,
    selectedReciterId,
    audioFollowAlongScroll,
    audioRepeatMode,
    audioPlaybackSpeed,
  } = state.preferences;

  const toggleQuranLayer = (
    field:
      | 'showQuranArabic'
      | 'showQuranBanglaPronunciation'
      | 'showQuranLatinTransliteration'
      | 'showQuranBanglaTranslation'
      | 'showSecondaryEnglish',
    checked: boolean
  ) => {
    const next = {
      showQuranArabic,
      showQuranBanglaPronunciation,
      showQuranLatinTransliteration,
      showQuranBanglaTranslation,
      showSecondaryEnglish,
      [field]: checked,
    };
    const anyOn =
      next.showQuranArabic ||
      next.showQuranBanglaPronunciation ||
      next.showQuranLatinTransliteration ||
      next.showQuranBanglaTranslation ||
      next.showSecondaryEnglish;
    if (!anyOn) {
      pushToast(
        locale === 'bn'
          ? 'অন্তত একটি পড়ার অপশন চালু রাখুন।'
          : 'Keep at least one reading layer enabled.',
        'info'
      );
      return;
    }
    const nextReadingMode: QuranReadingMode = !next.showQuranArabic
      ? 'translation_focus'
      : !next.showQuranBanglaPronunciation &&
        !next.showQuranLatinTransliteration &&
        !next.showQuranBanglaTranslation &&
        !next.showSecondaryEnglish
      ? 'arabic_only'
      : 'arabic_translation';

    updatePreferences({
      [field]: checked,
      readingMode: nextReadingMode,
      ...(checked && field !== 'showQuranArabic' && mushafLayout !== 'cards'
        ? { mushafLayout: 'cards' }
        : {}),
    });
  };
  const activeReciter = getReciterById(selectedReciterId);
  const arabicFontClass =
    quranScriptStyle === 'noorani_hafezi'
      ? 'font-arabic-noorani'
      : quranScriptStyle === 'indopak'
      ? 'font-arabic-indopak'
      : quranScriptStyle === 'amiri_classic'
      ? 'font-arabic-amiri'
      : quranScriptStyle === 'noto_naskh'
      ? 'font-arabic-noto-naskh'
      : 'font-arabic-quran';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fromCache, setFromCache] = useState(false);
  const [surahData, setSurahData] = useState<SurahDetailResponse | null>(null);
  const [juzData, setJuzData] = useState<JuzDetailResponse | null>(null);
  const [pageData, setPageData] = useState<MushafPageResponse | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [showLiveFollowTranslation, setShowLiveFollowTranslation] = useState(true);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockSentinelRef = useRef<{ release: () => Promise<void> } | null>(null);

  // Hands-free Auto-Scroll reading & Line Spacing comfort state
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<1 | 2 | 3>(1);
  const [arabicLineHeight, setArabicLineHeight] = useState<'compact' | 'normal' | 'relaxed'>('normal');

  useEffect(() => {
    if (!autoScrollActive) return;
    let rafId = 0;
    let lastTime = performance.now();
    const pxPerSec = autoScrollSpeed === 1 ? 22 : autoScrollSpeed === 2 ? 42 : 70;
    let carry = 0;

    const tick = (now: number) => {
      const dt = Math.min(100, now - lastTime) / 1000;
      lastTime = now;
      carry += pxPerSec * dt;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (window.scrollY >= maxScroll - 2) {
          setAutoScrollActive(false);
          return;
        }
        window.scrollBy(0, step);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoScrollActive, autoScrollSpeed]);

  const arabicLineHeightVal =
    arabicLineHeight === 'compact' ? 1.95 : arabicLineHeight === 'relaxed' ? 2.65 : 2.3;

  const [selectedMushafAyah, setSelectedMushafAyah] = useState<{
    ayah: QuranAyah;
    surahNumber: number;
    surahNameBn: string;
    surahNameEn: string;
  } | null>(null);
  const [pageJumpInput, setPageJumpInput] = useState(
    mode === 'page' ? String(targetNumber) : ''
  );

  // Release WakeLock on unmount
  useEffect(() => {
    return () => {
      if (wakeLockSentinelRef.current) {
        void wakeLockSentinelRef.current.release().catch(() => {});
        wakeLockSentinelRef.current = null;
      }
    };
  }, []);

  const toggleWakeLock = async () => {
    if (wakeLockActive) {
      if (wakeLockSentinelRef.current) {
        await wakeLockSentinelRef.current.release().catch(() => {});
        wakeLockSentinelRef.current = null;
      }
      setWakeLockActive(false);
      pushToast(
        locale === 'bn' ? 'স্ক্রিন ওয়েক-লক বন্ধ করা হয়েছে।' : 'Screen wake lock turned off.',
        'info'
      );
      return;
    }

    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (!nav.wakeLock) {
      pushToast(
        locale === 'bn'
          ? 'এই ব্রাউজারে স্ক্রিন চালু রাখার সুবিধা সাপোর্ট করে না।'
          : 'Screen Wake Lock is not supported in this browser.',
        'info'
      );
      return;
    }

    try {
      wakeLockSentinelRef.current = await nav.wakeLock.request('screen');
      setWakeLockActive(true);
      pushToast(
        locale === 'bn'
          ? 'পড়ার সময় স্ক্রিন চালু থাকবে।'
          : 'Screen will stay awake while you read.',
        'success'
      );
    } catch {
      pushToast(
        locale === 'bn' ? 'স্ক্রিন ওয়েক-লক চালু করা যায়নি।' : 'Could not activate wake lock.',
        'error'
      );
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSurahData(null);
    setJuzData(null);
    setPageData(null);
    setSelectedMushafAyah(null);

    const run = async () => {
      try {
        if (mode === 'surah') {
          const res = await loadSurahDetail(targetNumber);
          if (!active) return;
          setSurahData(res.data);
          setFromCache(res.fromCache);
          const focusAyah =
            res.data.ayahs.find((a) => a.numberInSurah === (highlightStartAyah ?? 1)) ??
            res.data.ayahs[0];
          if (focusAyah) {
            setLastRead({
              surahNumber: res.data.surah.number,
              ayahNumber: focusAyah.numberInSurah,
              page: focusAyah.page,
              juz: focusAyah.juz,
              surahNameBn: res.data.surah.nameBn,
              surahNameEn: res.data.surah.nameEn,
            });
          }
        } else if (mode === 'juz') {
          const res = await loadJuzDetail(targetNumber);
          if (!active) return;
          setJuzData(res.data);
          setFromCache(res.fromCache);
          const first = res.data.ayahs[0];
          if (first) {
            setLastRead({
              surahNumber: first.surahNumber,
              ayahNumber: first.numberInSurah,
              page: first.page,
              juz: first.juz,
              surahNameBn: first.surahNameBn,
              surahNameEn: first.surahNameEn,
            });
          }
        } else {
          const res = await loadMushafPage(targetNumber);
          if (!active) return;
          setPageData(res.data);
          setFromCache(res.fromCache);
          setPageJumpInput(String(targetNumber));
          const first = res.data.ayahs[0];
          if (first) {
            setLastRead({
              surahNumber: first.surahNumber,
              ayahNumber: first.numberInSurah,
              page: first.page,
              juz: first.juz,
              surahNameBn: first.surahNameBn,
              surahNameEn: first.surahNameEn,
            });
          }
        }
      } catch {
        if (!active) return;
        setError(
          locale === 'bn'
            ? 'কোরআনের এই অংশটি লোড করা যায়নি। অফলাইনে থাকলে আগে থেকে সংরক্ষিত সূরাগুলো পড়তে পারবেন।'
            : 'Unable to load this Quran section. If offline, previously cached surahs remain readable.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [mode, targetNumber, highlightStartAyah, locale, setLastRead]);

  // Smoothly scroll to targeted ayah once loaded
  useEffect(() => {
    if (!loading && mode === 'surah' && highlightStartAyah) {
      const el = document.getElementById(`ayah-${targetNumber}-${highlightStartAyah}`);
      if (el) {
        window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    }
  }, [loading, mode, targetNumber, highlightStartAyah]);

  // Genuine Ayah-by-Ayah Follow-Along auto-scroll synced to active canonical audio file
  useEffect(() => {
    if (loading || !track || !isPlaying || !audioFollowAlongScroll) return;
    const el = document.getElementById(`ayah-${track.surahNumber}-${track.ayahNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [loading, track, isPlaying, audioFollowAlongScroll]);

  // Resolve the currently playing ayah object if it is visible on this page/surah/juz
  const activePlayingVisibleAyah = useMemo(() => {
    if (!track) return null;
    if (mode === 'surah' && surahData && surahData.surah.number === track.surahNumber) {
      const found = surahData.ayahs.find((a) => a.numberInSurah === track.ayahNumber);
      if (found) {
        return {
          ayah: found,
          surahNumber: surahData.surah.number,
          surahNameBn: surahData.surah.nameBn,
          surahNameEn: surahData.surah.nameEn,
        };
      }
    }
    const multiList = mode === 'juz' ? juzData?.ayahs : mode === 'page' ? pageData?.ayahs : null;
    if (multiList) {
      const found = multiList.find(
        (a) => a.surahNumber === track.surahNumber && a.numberInSurah === track.ayahNumber
      );
      if (found) {
        return {
          ayah: found,
          surahNumber: found.surahNumber,
          surahNameBn: found.surahNameBn,
          surahNameEn: found.surahNameEn,
        };
      }
    }
    return null;
  }, [track, mode, surahData, juzData, pageData]);

  // Determine the first ayah of the currently open screen for 1-tap "Listen to this Page"
  const firstVisibleAyahRef = useMemo(() => {
    if (mode === 'surah' && surahData) {
      return {
        surahNumber: surahData.surah.number,
        ayahNumber: highlightStartAyah ?? 1,
      };
    }
    if (mode === 'juz' && juzData && juzData.ayahs[0]) {
      return {
        surahNumber: juzData.ayahs[0].surahNumber,
        ayahNumber: juzData.ayahs[0].numberInSurah,
      };
    }
    if (mode === 'page' && pageData && pageData.ayahs[0]) {
      return {
        surahNumber: pageData.ayahs[0].surahNumber,
        ayahNumber: pageData.ayahs[0].numberInSurah,
      };
    }
    return null;
  }, [mode, surahData, juzData, pageData, highlightStartAyah]);

  const isCurrentViewPlaying = Boolean(activePlayingVisibleAyah && isPlaying);

  const handleListenCurrentView = () => {
    if (!firstVisibleAyahRef) return;
    if (activePlayingVisibleAyah) {
      togglePlayPause();
    } else {
      playSurahAyah(firstVisibleAyahRef.surahNumber, firstVisibleAyahRef.ayahNumber);
    }
  };

  const handleCopyAyah = async (
    surahNum: number,
    surahName: string,
    ayah: QuranAyah
  ) => {
    const translation = ayah.translations[translationEdition];
    const editionName =
      locale === 'bn' ? EDITION_LABELS[translationEdition].bn : EDITION_LABELS[translationEdition].en;
    const text = `${ayah.arabicUthmani}\n\n${translation}\n— ${surahName} (${surahNum}:${ayah.numberInSurah}) · ${editionName}`;
    try {
      await navigator.clipboard.writeText(text);
      pushToast(
        locale === 'bn'
          ? `আয়াত ${surahNum}:${ayah.numberInSurah} কপি হয়েছে।`
          : `Copied Ayah ${surahNum}:${ayah.numberInSurah}.`,
        'success'
      );
    } catch {
      pushToast(
        locale === 'bn' ? 'কপি করা যায়নি।' : 'Could not copy to clipboard.',
        'error'
      );
    }
  };

  /**
   * Dedicated "Listen & Recite Along" Comfort Toolbar (শুনে শুনে পড়ুন)
   * Lets readers hear every page/surah while following along visually, with 1-tap slow pace,
   * per-ayah repeat, wake lock, and voice recording studio shortcut.
   */
  const renderListenAlongBar = () => {
    if (!firstVisibleAyahRef) return null;
    const isSlow = audioPlaybackSpeed === 0.75;
    const isRepeatAyah = audioRepeatMode === 'ayah';

    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleListenCurrentView}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] cursor-pointer"
            >
              {isCurrentViewPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isCurrentViewPlaying
                  ? locale === 'bn'
                    ? 'বিরতি দিন'
                    : 'Pause'
                  : mode === 'page'
                  ? locale === 'bn'
                    ? 'এই পৃষ্ঠা শুনে পড়ুন'
                    : 'Listen to Page'
                  : locale === 'bn'
                  ? 'শুনে শুনে পড়ুন'
                  : 'Listen & Follow'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  audioRepeatMode: isRepeatAyah ? 'none' : 'ayah',
                })
              }
              title={
                locale === 'bn'
                  ? 'একই আয়াত বারবার শুনে মুখস্থ বা মশক করুন'
                  : 'Repeat each ayah for listen-and-recite practice'
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                isRepeatAyah
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Repeat1 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'bn' ? 'আয়াত রিপিট' : 'Repeat Ayah'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  audioPlaybackSpeed: isSlow ? 1 : 0.75,
                })
              }
              title={
                locale === 'bn'
                  ? 'ধীর গতিতে (0.75x) শুনে শুনে তিলাওয়াত শিখুন'
                  : 'Slow pace (0.75x) for careful recitation'
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                isSlow
                  ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] text-[var(--text-main)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSlow ? '0.75x' : locale === 'bn' ? 'ধীর গতি' : 'Slow 0.75x'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void toggleWakeLock()}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                wakeLockActive
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {locale === 'bn' ? 'স্ক্রিন চালু' : 'Keep Awake'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ tab: 'more', sub: 'learn' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] cursor-pointer"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {locale === 'bn' ? 'নিজের কণ্ঠ মশক' : 'Voice Practice'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Follow-Along Translation Banner while listening in Mushaf / Noorani mode */}
        {activePlayingVisibleAyah &&
          mushafLayout !== 'cards' &&
          showLiveFollowTranslation && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--brand-primary)]/35 bg-[var(--brand-soft)]/60 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-[var(--brand-primary)]">
                  {locale === 'bn'
                    ? `এখন তিলাওয়াত হচ্ছে: ${activePlayingVisibleAyah.surahNameBn} (${activePlayingVisibleAyah.surahNumber}:${activePlayingVisibleAyah.ayah.numberInSurah}) · ${activeReciter.nameBn}`
                    : `Now Reciting: ${activePlayingVisibleAyah.surahNameEn} (${activePlayingVisibleAyah.surahNumber}:${activePlayingVisibleAyah.ayah.numberInSurah}) · ${activeReciter.nameEn}`}
                </div>
                <p className="mt-1 leading-relaxed text-[var(--text-main)]">
                  {activePlayingVisibleAyah.ayah.translations[translationEdition]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLiveFollowTranslation(false)}
                aria-label={locale === 'bn' ? 'লুকান' : 'Hide'}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        {/* Always-Visible Checkbox Layer Bar (Arabic / Bangla Pronunciation / Latin / Bangla / English) */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
          <span className="font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'পড়ার বক্স (টিক দিন):' : 'Reading Layers:'}
          </span>
          {(
            [
              {
                key: 'showQuranArabic' as const,
                checked: showQuranArabic,
                bn: 'আরবি',
                en: 'Arabic',
              },
              {
                key: 'showQuranBanglaPronunciation' as const,
                checked: showQuranBanglaPronunciation,
                bn: 'বাংলা উচ্চারণ',
                en: 'Bangla Pronunciation',
              },
              {
                key: 'showQuranLatinTransliteration' as const,
                checked: showQuranLatinTransliteration,
                bn: 'ইংরেজি উচ্চারণ',
                en: 'Transliteration',
              },
              {
                key: 'showQuranBanglaTranslation' as const,
                checked: showQuranBanglaTranslation,
                bn: 'বাংলা অনুবাদ',
                en: 'Bangla Meaning',
              },
              {
                key: 'showSecondaryEnglish' as const,
                checked: showSecondaryEnglish,
                bn: 'ইংরেজি অনুবাদ',
                en: 'English Meaning',
              },
            ] as const
          ).map((layer) => (
            <label
              key={layer.key}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium transition-colors cursor-pointer select-none ${
                layer.checked
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              <input
                type="checkbox"
                checked={layer.checked}
                onChange={(e) => toggleQuranLayer(layer.key, e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--brand-primary)] cursor-pointer"
              />
              <span>{locale === 'bn' ? layer.bn : layer.en}</span>
            </label>
          ))}
        </div>
      </div>
    );
  };

  const renderAyahRow = (
    ayah: QuranAyah,
    surahMeta: { number: number; nameBn: string; nameEn: string; nameArabic: string }
  ) => {
    const key = `${surahMeta.number}-${ayah.numberInSurah}`;
    const existingBookmark = state.bookmarks.find(
      (b) => b.surahNumber === surahMeta.number && b.ayahNumber === ayah.numberInSurah
    );
    const isLastRead =
      state.lastRead?.surahNumber === surahMeta.number &&
      state.lastRead?.ayahNumber === ayah.numberInSurah;
    const isHighlighted =
      mode === 'surah' &&
      highlightStartAyah !== undefined &&
      ayah.numberInSurah >= highlightStartAyah &&
      ayah.numberInSurah <= (highlightEndAyah ?? highlightStartAyah);
    const isAudioCurrent = isAyahActive(surahMeta.number, ayah.numberInSurah);

    const isEditingNote = editingNoteKey === key;

    return (
      <article
        key={ayah.globalNumber}
        id={`ayah-${surahMeta.number}-${ayah.numberInSurah}`}
        className={`rounded-2xl border p-5 transition-colors sm:p-6 ${
          isAudioCurrent
            ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70 ring-1 ring-[var(--brand-primary)]/35'
            : isHighlighted
            ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/55'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
        }`}
      >
        {/* Top Metadata & Action Row */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="tabular-nums font-semibold text-[var(--brand-primary)]">
              {surahMeta.number}:{ayah.numberInSurah}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {locale === 'bn' ? `পারা ${ayah.juz}` : `Juz ${ayah.juz}`}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => openMushafPage(ayah.page)}
              className="tabular-nums hover:text-[var(--brand-primary)] hover:underline cursor-pointer"
            >
              {locale === 'bn' ? `পৃষ্ঠা ${ayah.page}` : `Page ${ayah.page}`}
            </button>
            {ayah.sajda && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[var(--accent-gold)]">
                  {locale === 'bn' ? 'সিজদাহ তিলাওয়াত' : 'Sajdah Tilawah'}
                </span>
              </>
            )}
            {isAudioCurrent && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[var(--brand-primary)]">
                  {isPlaying
                    ? locale === 'bn'
                      ? 'তিলাওয়াত চলছে'
                      : 'Now Reciting'
                    : locale === 'bn'
                    ? 'বিরতি দেওয়া'
                    : 'Audio Paused'}
                </span>
              </>
            )}
            {isLastRead && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[var(--status-success)]">
                  {locale === 'bn' ? 'সর্বশেষ পাঠ' : 'Last Read'}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => playSurahAyah(surahMeta.number, ayah.numberInSurah)}
              title={
                isAudioCurrent && isPlaying
                  ? locale === 'bn'
                    ? 'তিলাওয়াত বিরতি দিন'
                    : 'Pause Recitation'
                  : locale === 'bn'
                  ? 'এই আয়াত থেকে তিলাওয়াত শুনুন'
                  : 'Play from this Ayah'
              }
              aria-label={
                isAudioCurrent && isPlaying
                  ? locale === 'bn'
                    ? 'বিরতি দিন'
                    : 'Pause'
                  : locale === 'bn'
                  ? 'তিলাওয়াত শুনুন'
                  : 'Play Ayah'
              }
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                isAudioCurrent
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'text-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
              }`}
            >
              {isAudioCurrent && isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setLastRead({
                  surahNumber: surahMeta.number,
                  ayahNumber: ayah.numberInSurah,
                  page: ayah.page,
                  juz: ayah.juz,
                  surahNameBn: surahMeta.nameBn,
                  surahNameEn: surahMeta.nameEn,
                });
                pushToast(
                  locale === 'bn'
                    ? `${surahMeta.nameBn} (${surahMeta.number}:${ayah.numberInSurah}) সর্বশেষ পাঠ হিসেবে সংরক্ষিত।`
                    : `Marked ${surahMeta.nameEn} (${surahMeta.number}:${ayah.numberInSurah}) as last read.`,
                  'info'
                );
              }}
              title={locale === 'bn' ? 'এখানে পাঠ চিহ্নিত করুন' : 'Mark as Last Read'}
              aria-label={locale === 'bn' ? 'সর্বশেষ পাঠ চিহ্নিত করুন' : 'Mark as Last Read'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                isLastRead
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (existingBookmark) {
                  removeBookmark(surahMeta.number, ayah.numberInSurah);
                  pushToast(
                    locale === 'bn' ? 'বুকমার্ক সরানো হয়েছে।' : 'Bookmark removed.',
                    'info'
                  );
                } else {
                  upsertBookmark({
                    surahNumber: surahMeta.number,
                    ayahNumber: ayah.numberInSurah,
                    page: ayah.page,
                    surahNameBn: surahMeta.nameBn,
                    surahNameEn: surahMeta.nameEn,
                  });
                  pushToast(
                    locale === 'bn' ? 'আয়াত বুকমার্ক করা হয়েছে।' : 'Ayah bookmarked.',
                    'success'
                  );
                }
              }}
              title={locale === 'bn' ? 'বুকমার্ক' : 'Bookmark'}
              aria-label={locale === 'bn' ? 'বুকমার্ক টগল করুন' : 'Toggle Bookmark'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                existingBookmark
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {existingBookmark ? (
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (isEditingNote) {
                  setEditingNoteKey(null);
                } else {
                  setEditingNoteKey(key);
                  setNoteDraft(existingBookmark?.note ?? '');
                }
              }}
              title={locale === 'bn' ? 'ব্যক্তিগত নোট' : 'Personal Note'}
              aria-label={locale === 'bn' ? 'ব্যক্তিগত নোট লিখুন' : 'Edit Personal Note'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                existingBookmark?.note
                  ? 'bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() =>
                void handleCopyAyah(
                  surahMeta.number,
                  locale === 'bn' ? surahMeta.nameBn : surahMeta.nameEn,
                  ayah
                )
              }
              title={locale === 'bn' ? 'কপি করুন' : 'Copy Ayah'}
              aria-label={locale === 'bn' ? 'আয়াত কপি করুন' : 'Copy Ayah'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Canonical Uthmani / Indo-Pak / Noorani Hafezi / Amiri / Noto Naskh Arabic Scripture */}
        {showQuranArabic && (
          <p
            dir="rtl"
            lang="ar"
            className={`${arabicFontClass} text-right text-[var(--text-main)]`}
            style={{ fontSize: `${arabicFontSize}px`, lineHeight: arabicLineHeightVal }}
          >
            {ayah.arabicUthmani}{' '}
            <span className="text-[var(--accent-gold)] select-none">
              ﴿{toArabicIndicDigits(ayah.numberInSurah)}﴾
            </span>
          </p>
        )}

        {/* Offline Phonetic Pronunciation Layers (Bengali & Latin) for Non-Arabic Readers */}
        {(showQuranBanglaPronunciation || showQuranLatinTransliteration) && (
          <div
            className={`${
              showQuranArabic ? 'mt-3.5 border-t border-[var(--border-subtle)] pt-3.5' : ''
            } space-y-2`}
          >
            {showQuranBanglaPronunciation && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--brand-primary)]">
                  {locale === 'bn' ? 'বাংলা উচ্চারণ' : 'Bengali Pronunciation'}
                </span>
                <p
                  className="leading-relaxed font-medium text-[var(--text-main)]"
                  style={{ fontSize: `${translationFontSize}px` }}
                >
                  {transliterateArabicToBengali(ayah.arabicUthmani)}
                </p>
              </div>
            )}
            {showQuranLatinTransliteration && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                  {locale === 'bn' ? 'ইংরেজি উচ্চারণ (Transliteration)' : 'Latin Transliteration'}
                </span>
                <p
                  className="leading-relaxed italic text-[var(--text-secondary)]"
                  style={{ fontSize: `${Math.max(13, translationFontSize - 1)}px` }}
                >
                  {transliterateArabicToLatin(ayah.arabicUthmani)}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Visually Separated Translation Layers (Bangla & English) */}
        {(showQuranBanglaTranslation || showSecondaryEnglish) && (
          <div
            className={
              showQuranArabic || showQuranBanglaPronunciation || showQuranLatinTransliteration
                ? 'mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-4'
                : 'space-y-2.5'
            }
          >
            {showQuranBanglaTranslation && (
              <p
                className="leading-relaxed text-[var(--text-secondary)]"
                style={{ fontSize: `${translationFontSize}px` }}
              >
                {translationEdition === 'en.sahih'
                  ? ayah.translations['bn.bengali']
                  : ayah.translations[translationEdition]}
              </p>
            )}
            {showSecondaryEnglish && (
              <p
                className="leading-relaxed text-[var(--text-muted)]"
                style={{ fontSize: `${Math.max(13, translationFontSize - 1)}px` }}
              >
                {ayah.translations['en.sahih']}
              </p>
            )}
          </div>
        )}

        {/* Saved Personal Note Display */}
        {existingBookmark?.note && !isEditingNote && (
          <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'আপনার নোট: ' : 'Your note: '}
            </span>
            <span>{existingBookmark.note}</span>
          </div>
        )}

        {/* Inline Personal Note Editor */}
        {isEditingNote && (
          <div className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5">
            <label
              htmlFor={`note-${key}`}
              className="block text-xs font-medium text-[var(--text-main)]"
            >
              {locale === 'bn'
                ? 'ব্যক্তিগত নোট (আপনার ডিভাইস ও অ্যাকাউন্টে ব্যক্তিগতভাবে সংরক্ষিত)'
                : 'Personal note (stored privately on your device & cloud account)'}
            </label>
            <textarea
              id={`note-${key}`}
              rows={2}
              maxLength={600}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={
                locale === 'bn'
                  ? 'এই আয়াত সম্পর্কে আপনার চিন্তা বা স্মারক লিখুন...'
                  : 'Write a personal reflection or reminder for this ayah...'
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditingNoteKey(null)}>
                {locale === 'bn' ? 'বাতিল' : 'Cancel'}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  upsertBookmark({
                    surahNumber: surahMeta.number,
                    ayahNumber: ayah.numberInSurah,
                    page: ayah.page,
                    surahNameBn: surahMeta.nameBn,
                    surahNameEn: surahMeta.nameEn,
                    note: noteDraft,
                  });
                  setEditingNoteKey(null);
                  pushToast(
                    locale === 'bn' ? 'নোট সংরক্ষিত হয়েছে।' : 'Personal note saved.',
                    'success'
                  );
                }}
              >
                {locale === 'bn' ? 'নোট সেভ করুন' : 'Save Note'}
              </Button>
            </div>
          </div>
        )}
      </article>
    );
  };

  // Render grouped ayahs for Juz or Mushaf Page views with Surah headers
  const renderGroupedMultiSurah = (
    ayahs: AyahWithSurahMeta[],
    bismillahUthmani: string
  ) => {
    let lastSurah = -1;
    return (
      <div className="space-y-4">
        {ayahs.map((ayah) => {
          const showSurahBanner = ayah.surahNumber !== lastSurah;
          lastSurah = ayah.surahNumber;
          return (
            <React.Fragment key={ayah.globalNumber}>
              {showSurahBanner && (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-5 py-4 text-center">
                  <button
                    type="button"
                    onClick={() => openSurah(ayah.surahNumber)}
                    className="inline-flex flex-col items-center cursor-pointer hover:opacity-85"
                  >
                    <span
                      dir="rtl"
                      lang="ar"
                      className={`${arabicFontClass} text-2xl text-[var(--brand-primary)]`}
                    >
                      {ayah.surahNameArabic}
                    </span>
                    <span className="mt-0.5 text-sm font-semibold text-[var(--text-main)]">
                      {ayah.surahNumber}. {locale === 'bn' ? ayah.surahNameBn : ayah.surahNameEn}
                    </span>
                  </button>
                  {ayah.numberInSurah === 1 && ayah.surahBismillahPre && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className={`${arabicFontClass} mt-3 border-t border-[var(--border-subtle)] pt-3 text-2xl text-[var(--text-main)]`}
                    >
                      {bismillahUthmani}
                    </p>
                  )}
                </div>
              )}
              {renderAyahRow(ayah, {
                number: ayah.surahNumber,
                nameBn: ayah.surahNameBn,
                nameEn: ayah.surahNameEn,
                nameArabic: ayah.surahNameArabic,
              })}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  /**
   * Classic Printed Mushaf & Authentic 15-Line Noorani Hafezi Ruled Page Renderer
   * Supports continuous justified RTL bold Noorani calligraphy, ruled horizontal lines,
   * running Manzil/Surah/Para header, ornate Surah opening border, and tap-to-play/inspect.
   */
  const renderPrintedMushafSheet = (
    items: Array<{
      ayah: QuranAyah;
      surahNumber: number;
      surahNameArabic: string;
      surahNameBn: string;
      surahNameEn: string;
      bismillahPre: boolean;
    }>,
    bismillahUthmani: string,
    headerRightLabel: string,
    headerCenterPage: number | string,
    headerLeftLabel: string,
    firstSurahNumber: number,
    isNooraniRuled: boolean
  ) => {
    const paper = PAPER_STYLES[mushafPaperTone] ?? PAPER_STYLES.ivory;
    const manzil = getManzilForSurah(firstSurahNumber);
    const sheetFontClass = isNooraniRuled ? 'font-arabic-noorani' : arabicFontClass;

    // Group contiguous ayahs by Surah so each Surah opens with its traditional banner
    const blocks: Array<{
      surahNumber: number;
      surahNameArabic: string;
      surahNameBn: string;
      surahNameEn: string;
      showHeader: boolean;
      showBismillah: boolean;
      ayahs: QuranAyah[];
    }> = [];

    for (const item of items) {
      const prev = blocks[blocks.length - 1];
      if (!prev || prev.surahNumber !== item.surahNumber) {
        blocks.push({
          surahNumber: item.surahNumber,
          surahNameArabic: item.surahNameArabic,
          surahNameBn: item.surahNameBn,
          surahNameEn: item.surahNameEn,
          showHeader: item.ayah.numberInSurah === 1 || blocks.length === 0,
          showBismillah: item.ayah.numberInSurah === 1 && item.bismillahPre,
          ayahs: [item.ayah],
        });
      } else {
        prev.ayahs.push(item.ayah);
      }
    }

    const pageNumeric = typeof headerCenterPage === 'number' ? headerCenterPage : null;

    return (
      <div className="space-y-4">
        <div
          className="mx-auto max-w-3xl rounded-2xl p-3 sm:p-5 shadow-sm transition-colors"
          style={{
            backgroundColor: paper.bg,
            color: paper.ink,
          }}
        >
          {/* Traditional Running Top Margin (Manzil + Surah + Arabic-Indic Page No + Para) */}
          <div className="mb-2 text-center">
            <div
              dir="rtl"
              lang="ar"
              className="font-arabic-noorani text-sm leading-tight"
              style={{ color: paper.muted }}
            >
              منزل {toArabicIndicDigits(manzil)}
            </div>
            <div
              className="mt-1 flex items-center justify-between gap-2 px-1 text-xs font-semibold"
              style={{ color: paper.ink }}
            >
              <span dir="rtl" lang="ar" className="truncate font-arabic-noorani text-sm">
                {headerLeftLabel}
              </span>
              <span className="tabular-nums font-arabic-noorani text-base font-bold">
                {pageNumeric !== null ? toArabicIndicDigits(pageNumeric) : headerCenterPage}
              </span>
              <span dir="rtl" lang="ar" className="truncate font-arabic-noorani text-sm">
                {headerRightLabel}
              </span>
            </div>
          </div>

          {/* Outer Double Border Frame (Noorani Hafezi Style) */}
          <div
            className="relative rounded-lg p-[3px]"
            style={{
              border: `2.5px solid ${paper.frameOuter}`,
            }}
          >
            {/* Subtle Right-Margin Ruku Indicator (ع) */}
            {isNooraniRuled && (
              <span
                aria-hidden="true"
                dir="rtl"
                lang="ar"
                className="pointer-events-none hidden sm:flex absolute -right-6 top-1/3 flex-col items-center font-arabic-noorani text-lg leading-none select-none"
                style={{ color: paper.muted }}
              >
                ع
              </span>
            )}

            <div
              className="rounded-[4px] px-3 py-4 sm:px-6 sm:py-5"
              style={{
                border: `1px solid ${paper.frameInner}`,
              }}
            >
              <div className="space-y-5">
                {blocks.map((block, bIdx) => (
                  <div key={`${block.surahNumber}-${bIdx}`} className="space-y-3">
                    {/* Ornate Surah Opening Header */}
                    {block.showHeader && (
                      <div
                        className="rounded-lg px-4 py-2.5 text-center"
                        style={{
                          border: `1.5px solid ${paper.frameInner}`,
                          background:
                            mushafPaperTone === 'dark'
                              ? 'rgba(20, 90, 70, 0.25)'
                              : 'linear-gradient(90deg, rgba(20,90,70,0.08), rgba(196,154,69,0.16), rgba(20,90,70,0.08))',
                        }}
                      >
                        <p
                          dir="rtl"
                          lang="ar"
                          className={`${sheetFontClass} text-2xl leading-snug`}
                          style={{
                            color: mushafPaperTone === 'dark' ? '#E5C675' : '#0B3D32',
                          }}
                        >
                          {block.surahNameArabic}
                        </p>
                        <p className="text-[11px] font-medium" style={{ color: paper.muted }}>
                          {block.surahNumber}.{' '}
                          {locale === 'bn' ? block.surahNameBn : block.surahNameEn}
                        </p>
                      </div>
                    )}

                    {block.showBismillah && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className={`${sheetFontClass} text-center text-2xl sm:text-[28px] leading-relaxed`}
                        style={{ color: paper.ink }}
                      >
                        {bismillahUthmani}
                      </p>
                    )}

                    {/* Continuous Justified Arabic Ayah Stream with Optional Noorani Ruled Lines */}
                    <div
                      dir="rtl"
                      lang="ar"
                      className={`${sheetFontClass} ${
                        isNooraniRuled ? 'noorani-ruled-lines' : ''
                      } text-justify`}
                      style={
                        {
                          fontSize: `${arabicFontSize}px`,
                          color: paper.ink,
                          textAlignLast: 'center',
                          '--noorani-rule-color': paper.ruleColor,
                        } as React.CSSProperties
                      }
                    >
                      {block.ayahs.map((ayah) => {
                        const isAudioActive = isAyahActive(
                          block.surahNumber,
                          ayah.numberInSurah
                        );
                        const isPicked =
                          selectedMushafAyah?.surahNumber === block.surahNumber &&
                          selectedMushafAyah?.ayah.numberInSurah === ayah.numberInSurah;
                        const isBookmarked = state.bookmarks.some(
                          (b) =>
                            b.surahNumber === block.surahNumber &&
                            b.ayahNumber === ayah.numberInSurah
                        );
                        return (
                          <span
                            key={ayah.globalNumber}
                            id={`ayah-${block.surahNumber}-${ayah.numberInSurah}`}
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              setSelectedMushafAyah({
                                ayah,
                                surahNumber: block.surahNumber,
                                surahNameBn: block.surahNameBn,
                                surahNameEn: block.surahNameEn,
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedMushafAyah({
                                  ayah,
                                  surahNumber: block.surahNumber,
                                  surahNameBn: block.surahNameBn,
                                  surahNameEn: block.surahNameEn,
                                });
                              }
                            }}
                            className="inline rounded-md px-0.5 transition-colors cursor-pointer"
                            style={{
                              backgroundColor: isAudioActive
                                ? mushafPaperTone === 'dark'
                                  ? 'rgba(43, 138, 107, 0.38)'
                                  : 'rgba(20, 90, 70, 0.17)'
                                : isPicked
                                ? mushafPaperTone === 'dark'
                                  ? 'rgba(196, 154, 69, 0.28)'
                                  : 'rgba(196, 154, 69, 0.24)'
                                : 'transparent',
                            }}
                          >
                            {ayah.arabicUthmani}{' '}
                            <span
                              className="select-none px-0.5 font-normal"
                              style={{
                                color: isBookmarked
                                  ? '#145A46'
                                  : mushafPaperTone === 'dark'
                                  ? '#D4AE5E'
                                  : '#9A7223',
                              }}
                            >
                              ﴿{toArabicIndicDigits(ayah.numberInSurah)}﴾
                            </span>{' '}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]"
            style={{ color: paper.muted }}
          >
            <span>
              {locale === 'bn'
                ? 'যেকোনো আয়াতে ট্যাপ করলে অনুবাদ, বুকমার্ক ও তিলাওয়াত দেখাবে'
                : 'Tap any ayah to play audio, view translation, or bookmark'}
            </span>
            <span className="tabular-nums font-medium">
              {locale === 'bn' ? `মঞ্জিল ${manzil}` : `Manzil ${manzil}`}
            </span>
          </div>
        </div>

        {/* Selected Ayah Inspector Card for Mushaf / Noorani Page Mode */}
        {selectedMushafAyah && (
          <SurfaceCard className="mx-auto max-w-3xl space-y-3 border-[var(--brand-primary)]/45">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[var(--brand-primary)]">
                {locale === 'bn' ? selectedMushafAyah.surahNameBn : selectedMushafAyah.surahNameEn}{' '}
                <span className="tabular-nums">
                  ({selectedMushafAyah.surahNumber}:{selectedMushafAyah.ayah.numberInSurah}) ·{' '}
                  {locale === 'bn'
                    ? `পৃষ্ঠা ${selectedMushafAyah.ayah.page}`
                    : `Page ${selectedMushafAyah.ayah.page}`}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={() =>
                    playSurahAyah(
                      selectedMushafAyah.surahNumber,
                      selectedMushafAyah.ayah.numberInSurah
                    )
                  }
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'শুনুন' : 'Play'}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    upsertBookmark({
                      surahNumber: selectedMushafAyah.surahNumber,
                      ayahNumber: selectedMushafAyah.ayah.numberInSurah,
                      page: selectedMushafAyah.ayah.page,
                      surahNameBn: selectedMushafAyah.surahNameBn,
                      surahNameEn: selectedMushafAyah.surahNameEn,
                    });
                    pushToast(
                      locale === 'bn' ? 'আয়াত বুকমার্ক করা হয়েছে।' : 'Ayah bookmarked.',
                      'success'
                    );
                  }}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'বুকমার্ক' : 'Bookmark'}</span>
                </Button>
                <button
                  type="button"
                  onClick={() => setSelectedMushafAyah(null)}
                  aria-label={locale === 'bn' ? 'বন্ধ করুন' : 'Close'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p
              className="leading-relaxed text-[var(--text-secondary)]"
              style={{ fontSize: `${translationFontSize}px` }}
            >
              {selectedMushafAyah.ayah.translations[translationEdition]}
            </p>
          </SurfaceCard>
        )}
      </div>
    );
  };

  const readingModes: Array<{ id: QuranReadingMode; bn: string; en: string }> = [
    { id: 'arabic_translation', bn: 'আরবি + অনুবাদ', en: 'Arabic + Translation' },
    { id: 'arabic_only', bn: 'শুধু আরবি', en: 'Arabic Only' },
    { id: 'translation_focus', bn: 'শুধু অনুবাদ', en: 'Translation Focus' },
  ];

  const layoutOptions: Array<{
    id: MushafLayoutMode;
    bn: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'cards', bn: 'আয়াত কার্ড', en: 'Cards', icon: LayoutList },
    { id: 'mushaf_page', bn: 'মুসহাফ', en: 'Mushaf', icon: BookOpen },
    { id: 'noorani_ruled', bn: 'নূরানী হাফিজি', en: 'Noorani Hafezi', icon: ScrollText },
  ];

  const editions: TranslationEditionId[] = ['bn.bengali', 'bn.hoque', 'en.sahih'];

  return (
    <div className="space-y-4">
      {/* Compact Sticky Reader App Bar */}
      <div className="sticky top-[52px] z-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-md md:top-[64px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => openQuranTab(mode === 'juz' ? 'juz' : 'surahs')}
              aria-label={locale === 'bn' ? 'কোরআন তালিকায় ফিরুন' : 'Back to Quran index'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:bg-[var(--brand-soft)] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[var(--text-main)] sm:text-base">
                {mode === 'surah' && surahData
                  ? `${surahData.surah.number}. ${
                      locale === 'bn' ? surahData.surah.nameBn : surahData.surah.nameEn
                    }`
                  : mode === 'juz'
                  ? locale === 'bn'
                    ? `পারা ${targetNumber}`
                    : `Juz ${targetNumber}`
                  : locale === 'bn'
                  ? `মুসহাফ পৃষ্ঠা ${targetNumber} / ৬০৪`
                  : `Mushaf Page ${targetNumber} / 604`}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
                {mode === 'surah' && surahData && (
                  <>
                    <span>
                      {locale === 'bn' ? surahData.surah.meaningBn : surahData.surah.meaningEn}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {surahData.surah.numberOfAyahs} {locale === 'bn' ? 'আয়াত' : 'Ayahs'}
                    </span>
                  </>
                )}
                {mode === 'juz' && juzData && (
                  <span className="tabular-nums">
                    {locale === 'bn'
                      ? `পৃষ্ঠা ${juzData.juz.pageStart}–${juzData.juz.pageEnd}`
                      : `Pages ${juzData.juz.pageStart}–${juzData.juz.pageEnd}`}
                  </span>
                )}
                {mode === 'page' && pageData && (
                  <span className="tabular-nums">
                    {locale === 'bn'
                      ? `পারা ${pageData.juzNumbers.join(', ')}`
                      : `Juz ${pageData.juzNumbers.join(', ')}`}
                  </span>
                )}
                {fromCache && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--status-success)]">
                      {locale === 'bn' ? 'অফলাইন' : 'Offline'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Quick Jump to Ayah (in Surah mode) */}
            {mode === 'surah' && surahData && (
              <select
                aria-label={locale === 'bn' ? 'আয়াতে যান' : 'Jump to Ayah'}
                defaultValue=""
                onChange={(e) => {
                  const num = Number(e.target.value);
                  if (!num) return;
                  const el = document.getElementById(`ayah-${surahData.surah.number}-${num}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="min-h-[38px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-medium text-[var(--text-main)] cursor-pointer"
              >
                <option value="">
                  {locale === 'bn' ? 'আয়াত...' : 'Ayah...'}
                </option>
                {surahData.ayahs.map((a) => (
                  <option key={a.numberInSurah} value={a.numberInSurah}>
                    {a.numberInSurah}
                  </option>
                ))}
              </select>
            )}

            {/* Quick Page Jump (in Page mode) */}
            {mode === 'page' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const p = Number(pageJumpInput);
                  if (Number.isInteger(p) && p >= 1 && p <= 604) {
                    openMushafPage(p);
                  }
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="number"
                  min={1}
                  max={604}
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                  aria-label={locale === 'bn' ? 'পৃষ্ঠা নম্বর' : 'Page number'}
                  className="tabular-nums h-9 w-16 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-medium text-[var(--text-main)]"
                />
                <Button type="submit" variant="secondary" size="sm">
                  {locale === 'bn' ? 'যান' : 'Go'}
                </Button>
              </form>
            )}

            {/* 3-Way Quick Reading Layout Segmented Switcher */}
            <div
              role="group"
              aria-label={locale === 'bn' ? 'পড়ার বিন্যাস' : 'Reading layout'}
              className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
            >
              {layoutOptions.map((opt) => {
                const Icon = opt.icon;
                const active = mushafLayout === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updatePreferences({ mushafLayout: opt.id })}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium transition-colors cursor-pointer sm:text-xs ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className={active ? 'inline' : 'hidden md:inline'}>
                      {locale === 'bn' ? opt.bn : opt.en}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setAutoScrollActive((prev) => !prev)}
              aria-pressed={autoScrollActive}
              title={locale === 'bn' ? 'হ্যান্ডস-ফ্রি অটো-স্ক্রল তিলাওয়াত' : 'Hands-free auto-scroll'}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                autoScrollActive
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:bg-[var(--brand-soft)]'
              }`}
            >
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {autoScrollActive
                  ? locale === 'bn'
                    ? 'স্ক্রল থামান'
                    : 'Stop Scroll'
                  : locale === 'bn'
                  ? 'অটো-স্ক্রল'
                  : 'Auto-Scroll'}
              </span>
            </button>

            {autoScrollActive && (
              <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 text-[11px]">
                {([1, 2, 3] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setAutoScrollSpeed(spd)}
                    className={`min-h-[30px] rounded-lg px-2 font-semibold cursor-pointer ${
                      autoScrollSpeed === spd
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                settingsOpen
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:bg-[var(--brand-soft)]'
              }`}
            >
              {settingsOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {locale === 'bn' ? 'সেটিংস' : 'Settings'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible In-Reader Settings Drawer */}
        {settingsOpen && (
          <div className="mt-4 space-y-4 border-t border-[var(--border-subtle)] pt-4">
            {/* Script Style Preview Picker (5 Arabic Quran Calligraphy Styles) */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'কুরআন লিপি / হরফ স্টাইল (৫টি ক্যালিগ্রাফি)'
                  : 'Quran Script & Calligraphy Style (5 Fonts)'}
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                {(
                  [
                    {
                      id: 'noorani_hafezi',
                      titleBn: 'নূরানী হাফিজিয়া',
                      titleEn: 'Noorani Hafezi',
                      fontClass: 'font-arabic-noorani',
                    },
                    {
                      id: 'indopak',
                      titleBn: 'ইন্দো-পাক',
                      titleEn: 'Indo-Pak Naskh',
                      fontClass: 'font-arabic-indopak',
                    },
                    {
                      id: 'uthmani',
                      titleBn: 'উসমানি মাদানি',
                      titleEn: 'Uthmani Madani',
                      fontClass: 'font-arabic-quran',
                    },
                    {
                      id: 'amiri_classic',
                      titleBn: 'আমিরি ক্লাসিক',
                      titleEn: 'Amiri Classic',
                      fontClass: 'font-arabic-amiri',
                    },
                    {
                      id: 'noto_naskh',
                      titleBn: 'নোটো নাসখ স্পষ্ট',
                      titleEn: 'Noto Naskh Clear',
                      fontClass: 'font-arabic-noto-naskh',
                    },
                  ] as const
                ).map((opt) => {
                  const active = quranScriptStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreferences({ quranScriptStyle: opt.id })}
                      className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--text-main)]">
                          {locale === 'bn' ? opt.titleBn : opt.titleEn}
                        </span>
                        {active && (
                          <span className="font-semibold text-[var(--brand-primary)]">✓</span>
                        )}
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className={`${opt.fontClass} mt-1.5 text-center text-xl text-[var(--text-main)]`}
                      >
                        ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Line Spacing & Auto-Scroll Quick Controls */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
                  {locale === 'bn' ? 'আরবি লাইনের ফাঁকা (Line Spacing)' : 'Arabic Line Spacing'}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'compact', bn: 'ঘন', en: 'Compact' },
                      { id: 'normal', bn: 'স্বাভাবিক', en: 'Normal' },
                      { id: 'relaxed', bn: 'প্রশস্ত', en: 'Relaxed' },
                    ] as const
                  ).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setArabicLineHeight(sp.id)}
                      className={`min-h-[36px] rounded-xl border text-xs font-medium cursor-pointer ${
                        arabicLineHeight === sp.id
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {locale === 'bn' ? sp.bn : sp.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[var(--text-main)]">
                  {locale === 'bn' ? 'হ্যান্ডস-ফ্রি অটো-স্ক্রল গতি' : 'Auto-Scroll Speed'}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { spd: 1 as const, bn: 'ধীর (১x)', en: 'Slow (1x)' },
                      { spd: 2 as const, bn: 'মাঝারি (২x)', en: 'Medium (2x)' },
                      { spd: 3 as const, bn: 'দ্রুত (৩x)', en: 'Brisk (3x)' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.spd}
                      type="button"
                      onClick={() => {
                        setAutoScrollSpeed(item.spd);
                        setAutoScrollActive(true);
                      }}
                      className={`min-h-[36px] rounded-xl border text-xs font-medium cursor-pointer ${
                        autoScrollActive && autoScrollSpeed === item.spd
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {locale === 'bn' ? item.bn : item.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Paper Tone Selector for Mushaf / Noorani Hafezi Pages */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[var(--text-main)]">
                {locale === 'bn' ? 'মুসহাফ কাগজের রঙ (চোখের আরামের জন্য)' : 'Mushaf Paper Tone'}
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['ivory', 'white', 'sepia', 'dark'] as const).map((tone) => {
                  const info = PAPER_STYLES[tone];
                  const active = mushafPaperTone === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => updatePreferences({ mushafPaperTone: tone })}
                      className={`flex min-h-[38px] items-center gap-2 rounded-xl border px-3 text-xs font-medium cursor-pointer ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 rounded-full border border-black/20"
                        style={{ backgroundColor: info.bg }}
                      />
                      <span className="truncate">
                        {locale === 'bn' ? info.labelBn : info.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Font Sizes */}
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <label htmlFor="reader-ar-size" className="font-medium text-[var(--text-main)]">
                      {locale === 'bn' ? 'আরবি ফন্ট' : 'Arabic Size'}
                    </label>
                    <span className="tabular-nums text-[var(--brand-primary)]">
                      {arabicFontSize}px
                    </span>
                  </div>
                  <input
                    id="reader-ar-size"
                    type="range"
                    min={24}
                    max={46}
                    step={2}
                    value={arabicFontSize}
                    onChange={(e) => updatePreferences({ arabicFontSize: Number(e.target.value) })}
                    className="w-full accent-[var(--brand-primary)] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <label htmlFor="reader-tr-size" className="font-medium text-[var(--text-main)]">
                      {locale === 'bn' ? 'অনুবাদ ফন্ট' : 'Translation Size'}
                    </label>
                    <span className="tabular-nums text-[var(--brand-primary)]">
                      {translationFontSize}px
                    </span>
                  </div>
                  <input
                    id="reader-tr-size"
                    type="range"
                    min={14}
                    max={22}
                    step={1}
                    value={translationFontSize}
                    onChange={(e) =>
                      updatePreferences({ translationFontSize: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--brand-primary)] cursor-pointer"
                  />
                </div>
              </div>

              {/* Quick Preset Reading Mode + Checkboxes */}
              <div>
                <span className="mb-2 block text-xs font-medium text-[var(--text-main)]">
                  {locale === 'bn' ? 'পড়ার স্তর (চেকবক্স)' : 'Visible Reading Layers'}
                </span>
                <div className="space-y-1.5">
                  {(
                    [
                      { key: 'showQuranArabic' as const, checked: showQuranArabic, bn: 'আরবি কুরআন', en: 'Arabic Quran' },
                      { key: 'showQuranBanglaPronunciation' as const, checked: showQuranBanglaPronunciation, bn: 'বাংলা উচ্চারণ', en: 'Bangla Pronunciation' },
                      { key: 'showQuranLatinTransliteration' as const, checked: showQuranLatinTransliteration, bn: 'ইংরেজি উচ্চারণ', en: 'Latin Transliteration' },
                      { key: 'showQuranBanglaTranslation' as const, checked: showQuranBanglaTranslation, bn: 'বাংলা অনুবাদ', en: 'Bangla Translation' },
                      { key: 'showSecondaryEnglish' as const, checked: showSecondaryEnglish, bn: 'ইংরেজি অনুবাদ', en: 'English Translation' },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex min-h-[32px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-main)] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => toggleQuranLayer(item.key, e.target.checked)}
                        className="h-4 w-4 accent-[var(--brand-primary)]"
                      />
                      <span>{locale === 'bn' ? item.bn : item.en}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Translation Edition */}
              <div className="space-y-2.5">
                <div>
                  <label
                    htmlFor="reader-edition-select"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-main)]"
                  >
                    {locale === 'bn' ? 'বাংলা অনুবাদ সংস্করণ' : 'Translation Edition'}
                  </label>
                  <select
                    id="reader-edition-select"
                    value={translationEdition}
                    onChange={(e) =>
                      updatePreferences({
                        translationEdition: e.target.value as TranslationEditionId,
                      })
                    }
                    className="min-h-[40px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)] cursor-pointer"
                  >
                    {editions.map((ed) => (
                      <option key={ed} value={ed}>
                        {locale === 'bn' ? EDITION_LABELS[ed].bn : EDITION_LABELS[ed].en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {readingModes.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        if (m.id === 'arabic_only') {
                          updatePreferences({
                            readingMode: m.id,
                            showQuranArabic: true,
                            showQuranBanglaPronunciation: false,
                            showQuranLatinTransliteration: false,
                            showQuranBanglaTranslation: false,
                            showSecondaryEnglish: false,
                          });
                        } else if (m.id === 'translation_focus') {
                          updatePreferences({
                            readingMode: m.id,
                            showQuranArabic: false,
                            showQuranBanglaTranslation: true,
                          });
                        } else {
                          updatePreferences({
                            readingMode: m.id,
                            showQuranArabic: true,
                            showQuranBanglaTranslation: true,
                          });
                        }
                      }}
                      className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        readingMode === m.id
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {locale === 'bn' ? m.bn : m.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Listen & Recite-Along Comfort Bar */}
      {!loading && !error && renderListenAlongBar()}

      {/* Loading / Error */}
      {loading && (
        <StateCard
          variant="loading"
          title={locale === 'bn' ? 'যাচাইকৃত কোরআন লোড হচ্ছে...' : 'Loading verified Quran text...'}
          body={
            locale === 'bn'
              ? 'উসমানি/নূরানী আরবি টেক্সট ও নির্বাচিত অনুবাদ প্রস্তুত করা হচ্ছে।'
              : 'Preparing canonical Arabic text and selected translation.'
          }
        />
      )}

      {!loading && error && (
        <StateCard
          variant="error"
          title={locale === 'bn' ? 'লোড করা যায়নি' : 'Could not load'}
          body={error}
          actionLabel={locale === 'bn' ? 'কোরআন তালিকায় ফিরুন' : 'Back to Quran Index'}
          onAction={() => openQuranTab('surahs')}
        />
      )}

      {/* Surah Header + Ayahs */}
      {!loading && mode === 'surah' && surahData && (
        <>
          {mushafLayout === 'cards' && (
            <div
              className="rounded-2xl border border-transparent p-6 text-center text-[#FAF8F2]"
              style={{
                background:
                  'linear-gradient(135deg, var(--hero-from) 0%, var(--hero-via) 55%, var(--hero-to) 100%)',
              }}
            >
              <p dir="rtl" lang="ar" className={`${arabicFontClass} text-3xl text-white sm:text-4xl`}>
                {surahData.surah.nameArabic}
              </p>
              <h1 className="mt-1 text-xl font-bold text-white">
                {surahData.surah.number}.{' '}
                {locale === 'bn' ? surahData.surah.nameBn : surahData.surah.nameEn}
              </h1>
              <p className="mt-1 text-xs text-[#D7E6E0]">
                {locale === 'bn' ? surahData.surah.meaningBn : surahData.surah.meaningEn} ·{' '}
                {surahData.surah.numberOfAyahs} {locale === 'bn' ? 'আয়াত' : 'Ayahs'} ·{' '}
                {locale === 'bn'
                  ? `পারা ${surahData.surah.juzStart}${
                      surahData.surah.juzEnd !== surahData.surah.juzStart
                        ? `–${surahData.surah.juzEnd}`
                        : ''
                    }`
                  : `Juz ${surahData.surah.juzStart}${
                      surahData.surah.juzEnd !== surahData.surah.juzStart
                        ? `–${surahData.surah.juzEnd}`
                        : ''
                    }`}{' '}
                ·{' '}
                {locale === 'bn'
                  ? `পৃষ্ঠা ${surahData.surah.pageStart}–${surahData.surah.pageEnd}`
                  : `Pages ${surahData.surah.pageStart}–${surahData.surah.pageEnd}`}
              </p>

              {surahData.surah.bismillahPre && (
                <p
                  dir="rtl"
                  lang="ar"
                  className={`${arabicFontClass} mt-4 border-t border-white/15 pt-4 text-2xl text-[#EAD7A1] sm:text-3xl`}
                >
                  {surahData.bismillahUthmani}
                </p>
              )}
            </div>
          )}

          {mushafLayout !== 'cards' ? (
            renderPrintedMushafSheet(
              surahData.ayahs.map((ayah) => ({
                ayah,
                surahNumber: surahData.surah.number,
                surahNameArabic: surahData.surah.nameArabic,
                surahNameBn: surahData.surah.nameBn,
                surahNameEn: surahData.surah.nameEn,
                bismillahPre: surahData.surah.bismillahPre,
              })),
              surahData.bismillahUthmani,
              `${getJuzTraditionalName(surahData.surah.juzStart)?.arabic ?? ''} ${toArabicIndicDigits(surahData.surah.juzStart)}`,
              surahData.surah.pageStart,
              `${surahData.surah.nameArabic.replace(/^سُورَةُ\s+/, '')} ${toArabicIndicDigits(surahData.surah.number)}`,
              surahData.surah.number,
              mushafLayout === 'noorani_ruled'
            )
          ) : (
            <div className="space-y-4">
              {surahData.ayahs.map((ayah) =>
                renderAyahRow(ayah, {
                  number: surahData.surah.number,
                  nameBn: surahData.surah.nameBn,
                  nameEn: surahData.surah.nameEn,
                  nameArabic: surahData.surah.nameArabic,
                })
              )}
            </div>
          )}

          {/* Prev / Next Surah Footer */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="secondary"
              disabled={surahData.surah.number <= 1}
              onClick={() => openSurah(surahData.surah.number - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'পূর্ববর্তী সূরা' : 'Previous Surah'}</span>
            </Button>
            <Button
              variant="primary"
              disabled={surahData.surah.number >= 114}
              onClick={() => openSurah(surahData.surah.number + 1)}
            >
              <span>{locale === 'bn' ? 'পরবর্তী সূরা' : 'Next Surah'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </>
      )}

      {/* Juz View */}
      {!loading && mode === 'juz' && juzData && (
        <>
          {mushafLayout !== 'cards'
            ? renderPrintedMushafSheet(
                juzData.ayahs.map((ayah) => ({
                  ayah,
                  surahNumber: ayah.surahNumber,
                  surahNameArabic: ayah.surahNameArabic,
                  surahNameBn: ayah.surahNameBn,
                  surahNameEn: ayah.surahNameEn,
                  bismillahPre: ayah.surahBismillahPre,
                })),
                juzData.bismillahUthmani,
                `${getJuzTraditionalName(juzData.juz.juzNumber)?.arabic ?? ''} ${toArabicIndicDigits(juzData.juz.juzNumber)}`,
                `${toArabicIndicDigits(juzData.juz.pageStart)}–${toArabicIndicDigits(juzData.juz.pageEnd)}`,
                juzData.ayahs[0]
                  ? `${juzData.ayahs[0].surahNameArabic.replace(/^سُورَةُ\s+/, '')} ${toArabicIndicDigits(juzData.ayahs[0].surahNumber)}`
                  : `الجزء ${toArabicIndicDigits(juzData.juz.juzNumber)}`,
                juzData.juz.startSurah,
                mushafLayout === 'noorani_ruled'
              )
            : renderGroupedMultiSurah(juzData.ayahs, juzData.bismillahUthmani)}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="secondary"
              disabled={juzData.juz.juzNumber <= 1}
              onClick={() => openJuz(juzData.juz.juzNumber - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'পূর্ববর্তী পারা' : 'Previous Juz'}</span>
            </Button>
            <Button
              variant="primary"
              disabled={juzData.juz.juzNumber >= 30}
              onClick={() => openJuz(juzData.juz.juzNumber + 1)}
            >
              <span>{locale === 'bn' ? 'পরবর্তী পারা' : 'Next Juz'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </>
      )}

      {/* Mushaf Page View */}
      {!loading && mode === 'page' && pageData && (
        <>
          {mushafLayout !== 'cards'
            ? renderPrintedMushafSheet(
                pageData.ayahs.map((ayah) => ({
                  ayah,
                  surahNumber: ayah.surahNumber,
                  surahNameArabic: ayah.surahNameArabic,
                  surahNameBn: ayah.surahNameBn,
                  surahNameEn: ayah.surahNameEn,
                  bismillahPre: ayah.surahBismillahPre,
                })),
                pageData.bismillahUthmani,
                `${getJuzTraditionalName(pageData.juzNumbers[0] ?? 1)?.arabic ?? ''} ${toArabicIndicDigits(pageData.juzNumbers[0] ?? 1)}`,
                pageData.pageNumber,
                pageData.ayahs[0]
                  ? `${pageData.ayahs[0].surahNameArabic.replace(/^سُورَةُ\s+/, '')} ${toArabicIndicDigits(pageData.ayahs[0].surahNumber)}`
                  : `صفحة ${toArabicIndicDigits(pageData.pageNumber)}`,
                pageData.ayahs[0]?.surahNumber ?? 1,
                mushafLayout === 'noorani_ruled'
              )
            : renderGroupedMultiSurah(pageData.ayahs, pageData.bismillahUthmani)}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="secondary"
              disabled={pageData.pageNumber <= 1}
              onClick={() => openMushafPage(pageData.pageNumber - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'পূর্ববর্তী পৃষ্ঠা' : 'Previous Page'}</span>
            </Button>
            <span className="tabular-nums text-xs font-medium text-[var(--text-muted)]">
              {pageData.pageNumber} / {pageData.totalPages}
            </span>
            <Button
              variant="primary"
              disabled={pageData.pageNumber >= 604}
              onClick={() => openMushafPage(pageData.pageNumber + 1)}
            >
              <span>{locale === 'bn' ? 'পরবর্তী পৃষ্ঠা' : 'Next Page'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </>
      )}

      {/* Subtle Verified Edition Attribution */}
      {!loading && !error && (
        <p className="text-center text-xs text-[var(--text-muted)]">
          {locale === 'bn'
            ? `উৎস: তানযিল উসমানি স্ক্রিপ্ট (CC BY 3.0) · অনুবাদ: ${EDITION_LABELS[translationEdition].bn}`
            : `Source: Tanzil Uthmani Script (CC BY 3.0) · Translation: ${EDITION_LABELS[translationEdition].en}`}
        </p>
      )}
    </div>
  );
}

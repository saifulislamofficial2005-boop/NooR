import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Layers,
  Pause,
  Play,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { getJuzTraditionalName } from '../shared/juzNames';
import type {
  JuzSummary,
  QuranSearchResponse,
  SurahSummary,
} from '../shared/quranTypes';
import type { Locale } from '../shared/validation';
import { loadJuzIndex, loadSurahIndex } from '../state/quranOfflineCache';
import { QuranReaderSurface } from '../components/quran/QuranReaderSurface';
import { RegularSurahsSection } from '../components/quran/RegularSurahsSection';
import { Button, StateCard, SurfaceCard } from '../components/ui/Primitives';

type QuranHubTab = 'surahs' | 'regular' | 'juz' | 'bookmarks' | 'search';

export function QuranView() {
  const {
    locale,
    route,
    state,
    openSurah,
    openJuz,
    openMushafPage,
    openQuranTab,
    updatePreferences,
    removeBookmark,
    pushToast,
  } = useApp();

  const quranRoute =
    route.tab === 'quran' && route.quran
      ? route.quran
      : { mode: 'index' as const, tab: 'surahs' as const };

  // If currently reading a Surah, Juz, or Mushaf Page -> render full focused Reader Surface
  if (quranRoute.mode === 'surah') {
    return (
      <QuranReaderSurface
        mode="surah"
        targetNumber={quranRoute.surahNumber}
        highlightStartAyah={quranRoute.ayahNumber}
        highlightEndAyah={quranRoute.highlightEndAyah}
      />
    );
  }

  if (quranRoute.mode === 'juz') {
    return <QuranReaderSurface mode="juz" targetNumber={quranRoute.juzNumber} />;
  }

  if (quranRoute.mode === 'page') {
    return <QuranReaderSurface mode="page" targetNumber={quranRoute.pageNumber} />;
  }

  return (
    <QuranHubWorkspace
      activeTab={quranRoute.tab ?? 'surahs'}
      onSelectTab={openQuranTab}
      locale={locale}
      state={state}
      openSurah={openSurah}
      openJuz={openJuz}
      openMushafPage={openMushafPage}
      updatePreferences={updatePreferences}
      removeBookmark={removeBookmark}
      pushToast={pushToast}
    />
  );
}

interface QuranHubProps {
  activeTab: QuranHubTab;
  onSelectTab: (tab: QuranHubTab) => void;
  locale: Locale;
  state: ReturnType<typeof useApp>['state'];
  openSurah: ReturnType<typeof useApp>['openSurah'];
  openJuz: ReturnType<typeof useApp>['openJuz'];
  openMushafPage: ReturnType<typeof useApp>['openMushafPage'];
  updatePreferences: ReturnType<typeof useApp>['updatePreferences'];
  removeBookmark: ReturnType<typeof useApp>['removeBookmark'];
  pushToast: ReturnType<typeof useApp>['pushToast'];
}

function QuranHubWorkspace({
  activeTab,
  onSelectTab,
  locale,
  state,
  openSurah,
  openJuz,
  openMushafPage,
  updatePreferences,
  removeBookmark,
  pushToast,
}: QuranHubProps) {
  const { track, isPlaying, playSurahAyah } = useAudioPlayer();
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [juzList, setJuzList] = useState<JuzSummary[]>([]);
  const [loadingIndex, setLoadingIndex] = useState(true);
  const [indexError, setIndexError] = useState('');

  const [surahFilter, setSurahFilter] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [mushafPageInput, setMushafPageInput] = useState('');

  // Global search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResult, setSearchResult] = useState<QuranSearchResponse | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingIndex(true);
    setIndexError('');

    Promise.all([loadSurahIndex(), loadJuzIndex()])
      .then(([sRes, jRes]) => {
        if (!active) return;
        setSurahs(sRes.data);
        setJuzList(jRes.data);
      })
      .catch(() => {
        if (!active) return;
        setIndexError(
          locale === 'bn'
            ? 'সূরা তালিকা লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
            : 'Unable to load the Surah index. Check your connection and try again.'
        );
      })
      .finally(() => {
        if (active) setLoadingIndex(false);
      });

    return () => {
      active = false;
    };
  }, [locale]);

  const surahByNumber = useMemo(() => {
    const map = new Map<number, SurahSummary>();
    for (const s of surahs) map.set(s.number, s);
    return map;
  }, [surahs]);

  const arabicFontClass =
    state.preferences.quranScriptStyle === 'indopak' ? 'font-arabic-indopak' : 'font-arabic-quran';

  const filteredSurahs = useMemo(() => {
    const q = surahFilter.trim().toLowerCase();
    return surahs.filter((s) => {
      if (revelationFilter !== 'all' && s.revelationType !== revelationFilter) return false;
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.nameBn.toLowerCase().includes(q) ||
        s.meaningBn.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.meaningEn.toLowerCase().includes(q) ||
        s.nameArabic.includes(surahFilter.trim())
      );
    });
  }, [surahs, surahFilter, revelationFilter]);

  const executeGlobalSearch = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    setSearchLoading(true);
    setSearchError('');
    try {
      const params = new URLSearchParams({
        q: trimmed,
        edition: state.preferences.translationEdition,
      });
      const res = await fetch(`/api/quran/search?${params.toString()}`);
      if (!res.ok) throw new Error('Search failed');
      const data = (await res.json()) as QuranSearchResponse;
      setSearchResult(data);
    } catch {
      setSearchError(
        locale === 'bn'
          ? 'সার্চ সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Search could not complete. Please try again.'
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (activeTab !== 'search') {
      onSelectTab('search');
    }
    void executeGlobalSearch(searchQuery);
  };

  const tabs: Array<{
    id: QuranHubTab;
    labelBn: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'surahs', labelBn: 'সকল সূরা (১১৪)', labelEn: 'All Surahs (114)', icon: BookOpen },
    { id: 'regular', labelBn: 'নিয়মিত ও ফজিলত', labelEn: 'Regular & Virtues', icon: Sparkles },
    { id: 'juz', labelBn: '৩০ পারা', labelEn: '30 Juz', icon: Layers },
    {
      id: 'bookmarks',
      labelBn: 'বুকমার্ক ও নোট',
      labelEn: 'Bookmarks',
      icon: Bookmark,
      count: state.bookmarks.length,
    },
    { id: 'search', labelBn: 'সার্চ', labelEn: 'Search', icon: Search },
  ];

  return (
    <div className="space-y-5">
      {/* Compact Application Command Bar: Search + Mushaf Page Jump + Continue Reading */}
      <SurfaceCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={handleGlobalSearchSubmit} className="flex flex-1 gap-2">
            <label htmlFor="quran-global-search" className="sr-only">
              {locale === 'bn' ? 'কোরআন সার্চ করুন' : 'Search the Quran'}
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="quran-global-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  locale === 'bn'
                    ? 'সূরা, আয়াত (যেমন ২:২৫৫), আরবি বা বাংলা শব্দ খুঁজুন...'
                    : 'Search surah, ayah (e.g. 2:255), Arabic, Bengali, or English...'
                }
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-10 pr-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
            <Button type="submit" size="md" disabled={!searchQuery.trim() || searchLoading}>
              {locale === 'bn' ? 'খুঁজুন' : 'Search'}
            </Button>
          </form>

          {/* Direct Madani Mushaf Page 1-604 Jump */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const p = Number(mushafPageInput);
              if (Number.isInteger(p) && p >= 1 && p <= 604) {
                openMushafPage(p);
              } else {
                pushToast(
                  locale === 'bn' ? '১ থেকে ৬০৪-এর মধ্যে পৃষ্ঠা নম্বর দিন।' : 'Enter a Mushaf page between 1 and 604.',
                  'error'
                );
              }
            }}
            className="flex items-center gap-2 shrink-0"
          >
            <input
              type="number"
              min={1}
              max={604}
              value={mushafPageInput}
              onChange={(e) => setMushafPageInput(e.target.value)}
              placeholder={locale === 'bn' ? 'পৃষ্ঠা ১–৬০৪' : 'Page 1–604'}
              aria-label={locale === 'bn' ? 'মুসহাফ পৃষ্ঠা নম্বর' : 'Mushaf Page Number'}
              className="tabular-nums min-h-[44px] w-28 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
            <Button type="submit" variant="secondary" size="md">
              {locale === 'bn' ? 'মুসহাফ' : 'Mushaf'}
            </Button>
          </form>
        </div>

        {/* Last Read Resume Strip */}
        {state.lastRead && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <div className="text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--brand-primary)]">
                {locale === 'bn' ? 'সর্বশেষ পাঠ: ' : 'Last Read: '}
              </span>
              <span className="font-medium text-[var(--text-main)]">
                {locale === 'bn' ? state.lastRead.surahNameBn : state.lastRead.surahNameEn} (
                {state.lastRead.surahNumber}:{state.lastRead.ayahNumber})
              </span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {locale === 'bn'
                  ? `পারা ${state.lastRead.juz} · পৃষ্ঠা ${state.lastRead.page}`
                  : `Juz ${state.lastRead.juz} · Page ${state.lastRead.page}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => openSurah(state.lastRead!.surahNumber, state.lastRead!.ayahNumber)}
              className="font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
            >
              {locale === 'bn' ? 'পড়া চালিয়ে যান →' : 'Continue Reading →'}
            </button>
          </div>
        )}
        {/* 4-Mode Quick Reading Launcher for Non-Arabic & Hafezi Readers */}
        <div className="border-t border-[var(--border-subtle)] pt-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'আপনার পছন্দমতো কুরআন পড়ার ধরন বেছে নিন'
                : 'Choose Your Preferred Quran Reading Mode'}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              {locale === 'bn' ? 'আরবি না জানলেও পড়ুন' : 'Arabic optional'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {(
              [
                {
                  id: 'bn_pron_tr',
                  titleBn: 'বাংলা উচ্চারণ + অর্থ',
                  titleEn: 'Bangla Pronunciation + Meaning',
                  descBn: 'যারা আরবি পড়তে পারেন না',
                  descEn: 'For non-Arabic readers',
                  apply: () => {
                    updatePreferences({
                      mushafLayout: 'cards',
                      readingMode: 'translation_focus',
                      showQuranArabic: false,
                      showQuranBanglaPronunciation: true,
                      showQuranLatinTransliteration: false,
                      showQuranBanglaTranslation: true,
                      showSecondaryEnglish: false,
                    });
                    openSurah(state.lastRead?.surahNumber ?? 1, state.lastRead?.ayahNumber);
                  },
                },
                {
                  id: 'bn_en_only',
                  titleBn: 'শুধু বাংলা ও ইংরেজি অর্থ',
                  titleEn: 'Bangla & English Meaning Only',
                  descBn: 'অর্থ বুঝে পূর্ণ কুরআন পাঠ',
                  descEn: 'Pure translation study',
                  apply: () => {
                    updatePreferences({
                      mushafLayout: 'cards',
                      readingMode: 'translation_focus',
                      showQuranArabic: false,
                      showQuranBanglaPronunciation: false,
                      showQuranLatinTransliteration: false,
                      showQuranBanglaTranslation: true,
                      showSecondaryEnglish: true,
                    });
                    openSurah(state.lastRead?.surahNumber ?? 1, state.lastRead?.ayahNumber);
                  },
                },
                {
                  id: 'all_layers',
                  titleBn: 'আরবি + উচ্চারণ + অর্থ',
                  titleEn: 'Arabic + Pronunciation + Meaning',
                  descBn: 'সব স্তর একসাথে দেখুন',
                  descEn: 'Complete 3-layer study view',
                  apply: () => {
                    updatePreferences({
                      mushafLayout: 'cards',
                      readingMode: 'arabic_translation',
                      showQuranArabic: true,
                      showQuranBanglaPronunciation: true,
                      showQuranLatinTransliteration: false,
                      showQuranBanglaTranslation: true,
                      showSecondaryEnglish: false,
                    });
                    openSurah(state.lastRead?.surahNumber ?? 1, state.lastRead?.ayahNumber);
                  },
                },
                {
                  id: 'noorani_mushaf',
                  titleBn: 'নূরানী হাফিজি মুসহাফ',
                  titleEn: 'Noorani Hafezi Mushaf',
                  descBn: '১৫-লাইন ছাপা পাতার অভিজ্ঞতা',
                  descEn: '15-line printed page view',
                  apply: () => {
                    updatePreferences({
                      mushafLayout: 'noorani_ruled',
                      quranScriptStyle: 'noorani_hafezi',
                      readingMode: 'arabic_only',
                      showQuranArabic: true,
                    });
                    openMushafPage(state.lastRead?.page ?? 1);
                  },
                },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={preset.apply}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-left transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]/60 cursor-pointer"
              >
                <div className="text-xs font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? preset.titleBn : preset.titleEn}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {locale === 'bn' ? preset.descBn : preset.descEn}
                </div>
              </button>
            ))}
          </div>
        </div>
      </SurfaceCard>

      {/* 5-Tab Application Sub-Navigation */}
      <div
        role="tablist"
        aria-label={locale === 'bn' ? 'কোরআন বিভাগসমূহ' : 'Quran sections'}
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(tab.id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locale === 'bn' ? tab.labelBn : tab.labelEn}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="tabular-nums opacity-85">({tab.count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ALL 114 SURAHS */}
      {activeTab === 'surahs' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={surahFilter}
              onChange={(e) => setSurahFilter(e.target.value)}
              placeholder={
                locale === 'bn'
                  ? 'সূরার নাম বা নম্বর দিয়ে ফিল্টার করুন (যেমন ইয়াসিন, ৬৭)...'
                  : 'Filter by Surah name or number (e.g. Yasin, 67)...'
              }
              className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none sm:max-w-sm"
            />

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', bn: 'সব (১১৪)', en: 'All (114)' },
                  { id: 'Meccan', bn: 'মাক্কি', en: 'Meccan' },
                  { id: 'Medinan', bn: 'মাদানি', en: 'Medinan' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRevelationFilter(item.id)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                    revelationFilter === item.id
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {locale === 'bn' ? item.bn : item.en}
                </button>
              ))}
            </div>
          </div>

          {loadingIndex && (
            <StateCard
              variant="loading"
              title={locale === 'bn' ? '১১৪ সূরা লোড হচ্ছে...' : 'Loading all 114 Surahs...'}
              body={locale === 'bn' ? 'অনুগ্রহ করে অপেক্ষা করুন।' : 'Please wait a moment.'}
            />
          )}

          {!loadingIndex && indexError && (
            <StateCard
              variant="error"
              title={locale === 'bn' ? 'তালিকা লোড হয়নি' : 'Failed to load index'}
              body={indexError}
            />
          )}

          {!loadingIndex && !indexError && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSurahs.map((s) => {
                const isSurahPlaying = track?.surahNumber === s.number && isPlaying;
                return (
                  <div
                    key={s.number}
                    className={`group flex min-h-[82px] items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-3 transition-colors ${
                      track?.surahNumber === s.number
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/55'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => playSurahAyah(s.number, 1)}
                      aria-label={
                        isSurahPlaying
                          ? locale === 'bn'
                            ? `${s.nameBn} বিরতি দিন`
                            : `Pause ${s.nameEn}`
                          : locale === 'bn'
                          ? `${s.nameBn} তিলাওয়াত শুনুন`
                          : `Play ${s.nameEn}`
                      }
                      title={locale === 'bn' ? 'অডিও চালান' : 'Play Recitation'}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        isSurahPlaying
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                      }`}
                    >
                      {isSurahPlaying ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openSurah(s.number)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--brand-primary)]">
                          <span className="tabular-nums text-[var(--text-muted)] mr-1">
                            {s.number}.
                          </span>
                          {locale === 'bn' ? s.nameBn : s.nameEn}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                          {locale === 'bn' ? s.meaningBn : s.meaningEn} ·{' '}
                          <span className="tabular-nums">
                            {s.numberOfAyahs} {locale === 'bn' ? 'আয়াত' : 'Ayahs'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          dir="rtl"
                          lang="ar"
                          className={`${arabicFontClass} text-lg leading-none text-[var(--text-main)]`}
                        >
                          {s.nameArabic.replace(/^سُورَةُ\s+/, '')}
                        </div>
                        <div className="mt-1 tabular-nums text-[11px] text-[var(--text-muted)]">
                          {locale === 'bn' ? `পৃ. ${s.pageStart}` : `p. ${s.pageStart}`}
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: IMPORTANT & REGULAR SURAHS (WITH FAZILAT & TIME-OF-DAY) */}
      {activeTab === 'regular' && <RegularSurahsSection />}

      {/* TAB 3: 30 JUZ / PARA WITH TRADITIONAL ARABIC OPENING NAMES */}
      {activeTab === 'juz' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {juzList.map((j) => {
            const trad = getJuzTraditionalName(j.juzNumber);
            return (
              <button
                key={j.juzNumber}
                type="button"
                onClick={() => openJuz(j.juzNumber)}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]/45 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="tabular-nums flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)]">
                      {j.juzNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--brand-primary)]">
                        {locale === 'bn'
                          ? trad?.nameBn ?? `পারা ${j.juzNumber}`
                          : trad?.nameEn ?? `Juz ${j.juzNumber}`}
                      </div>
                      <div className="tabular-nums text-[11px] text-[var(--text-muted)]">
                        {locale === 'bn'
                          ? `পারা ${j.juzNumber} · পাতা ${j.pageStart}–${j.pageEnd}`
                          : `Juz ${j.juzNumber} · Pages ${j.pageStart}–${j.pageEnd}`}
                      </div>
                    </div>
                  </div>

                  {trad && (
                    <span
                      dir="rtl"
                      lang="ar"
                      className={`${arabicFontClass} shrink-0 text-xl leading-none text-[var(--brand-primary)]`}
                    >
                      {trad.arabic}
                    </span>
                  )}
                </div>

                <div className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="truncate">
                    {locale === 'bn'
                      ? `${j.startSurahNameBn} (${j.startSurah}:${j.startAyah}) → ${j.endSurahNameBn}`
                      : `${j.startSurahNameEn} (${j.startSurah}:${j.startAyah}) → ${j.endSurahNameEn}`}
                  </span>
                  <span className="tabular-nums shrink-0 text-[11px] text-[var(--text-muted)]">
                    {j.ayahCount} {locale === 'bn' ? 'আয়াত' : 'ayahs'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 4: BOOKMARKS & PERSONAL NOTES (WITH DIRECT AUDIO PLAY, PAGE NO & ARABIC CALLIGRAPHY) */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-4">
          {state.bookmarks.length === 0 ? (
            <StateCard
              variant="empty"
              title={locale === 'bn' ? 'কোনো বুকমার্ক বা নোট নেই' : 'No Bookmarks or Notes Yet'}
              body={
                locale === 'bn'
                  ? 'যেকোনো সূরা পড়ার সময় আয়াতের ওপরের বুকমার্ক বা নোট আইকনে চাপলে তা আপনার ডিভাইসে সংরক্ষিত থাকবে।'
                  : 'While reading any surah, tap the Bookmark or Note icon on any ayah to save it privately on this device.'
              }
              actionLabel={locale === 'bn' ? 'নিয়মিত সূরা দেখুন' : 'Browse Regular Surahs'}
              onAction={() => onSelectTab('regular')}
            />
          ) : (
            <div className="space-y-3">
              {state.bookmarks.map((bm) => {
                const surahMeta = surahByNumber.get(bm.surahNumber);
                const isThisPlaying =
                  track?.surahNumber === bm.surahNumber &&
                  track?.ayahNumber === bm.ayahNumber &&
                  isPlaying;
                return (
                  <SurfaceCard
                    key={bm.id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <button
                      type="button"
                      onClick={() => playSurahAyah(bm.surahNumber, bm.ayahNumber)}
                      aria-label={locale === 'bn' ? 'বুকমার্ক আয়াত শুনুন' : 'Play bookmarked ayah'}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        isThisPlaying
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--accent-gold)]/50 bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] hover:bg-[var(--brand-primary)] hover:border-[var(--brand-primary)] hover:text-white'
                      }`}
                    >
                      {isThisPlaying ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openSurah(bm.surahNumber, bm.ayahNumber)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-[var(--text-main)] hover:text-[var(--brand-primary)]">
                        <span>
                          {locale === 'bn'
                            ? bm.surahNameBn || surahMeta?.nameBn || `সূরা ${bm.surahNumber}`
                            : bm.surahNameEn || surahMeta?.nameEn || `Surah ${bm.surahNumber}`}
                        </span>
                        <span className="tabular-nums text-xs font-medium text-[var(--brand-primary)]">
                          ({bm.surahNumber}:{bm.ayahNumber})
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
                        {(bm.page ?? surahMeta?.pageStart) && (
                          <span className="tabular-nums font-medium text-[var(--text-secondary)]">
                            {locale === 'bn'
                              ? `পৃষ্ঠা নং: ${bm.page ?? surahMeta?.pageStart}`
                              : `Page No: ${bm.page ?? surahMeta?.pageStart}`}
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>
                          {new Date(bm.createdAt).toLocaleString(
                            locale === 'bn' ? 'bn-BD' : 'en-US',
                            { dateStyle: 'medium', timeStyle: 'short' }
                          )}
                        </span>
                      </div>
                      {bm.note && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {bm.note}
                        </p>
                      )}
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {surahMeta && (
                        <span
                          dir="rtl"
                          lang="ar"
                          className={`${arabicFontClass} hidden sm:inline text-xl leading-none text-[var(--text-main)]`}
                        >
                          {surahMeta.nameArabic.replace(/^سُورَةُ\s+/, '')}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeBookmark(bm.surahNumber, bm.ayahNumber)}
                        aria-label={locale === 'bn' ? 'বুকমার্ক মুছুন' : 'Remove bookmark'}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: GLOBAL VERIFIED QURAN SEARCH */}
      {activeTab === 'search' && (
        <div className="space-y-4">
          {searchLoading && (
            <StateCard
              variant="loading"
              title={locale === 'bn' ? '৬,২৩৬ আয়াতে খোঁজা হচ্ছে...' : 'Searching 6,236 verified ayahs...'}
              body={locale === 'bn' ? 'লোকাল ভেরিফায়েড ইনডেক্সে অনুসন্ধান চলছে।' : 'Querying the verified local Quran index.'}
            />
          )}

          {!searchLoading && searchError && (
            <StateCard
              variant="error"
              title={locale === 'bn' ? 'সার্চ ত্রুটি' : 'Search Error'}
              body={searchError}
            />
          )}

          {!searchLoading && !searchError && !searchResult && (
            <StateCard
              variant="empty"
              title={locale === 'bn' ? 'সম্পূর্ণ কোরআনে সার্চ করুন' : 'Search Across the Entire Quran'}
              body={
                locale === 'bn'
                  ? 'ওপরের সার্চ বক্সে সূরার নাম (ইয়াসিন, কাহফ), আয়াত নম্বর (২:২৫৫ বা 2:255), আরবি শব্দ (الرحمن) বা বাংলা/ইংরেজি শব্দ লিখে সার্চ করুন।'
                  : 'Enter a Surah name (Kahf, Yasin), ayah reference (2:255), Arabic word, or Bengali/English keyword in the search bar above.'
              }
            />
          )}

          {!searchLoading && searchResult && (
            <div className="space-y-5">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? `“${searchResult.query}” এর জন্য মোট ${searchResult.totalMatches}টি ফলাফল পাওয়া গেছে`
                  : `Found ${searchResult.totalMatches} matches for “${searchResult.query}”`}
              </div>

              {searchResult.matchedSurahs.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'সম্পর্কিত সূরা' : 'Matching Surahs'}
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {searchResult.matchedSurahs.map((s) => (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => openSurah(s.number)}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left hover:border-[var(--brand-primary)] cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[var(--text-main)]">
                            {s.number}. {locale === 'bn' ? s.nameBn : s.nameEn}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {s.numberOfAyahs} {locale === 'bn' ? 'আয়াত' : 'Ayahs'}
                          </div>
                        </div>
                        <span dir="rtl" lang="ar" className="font-arabic-quran text-lg text-[var(--brand-primary)]">
                          {s.nameArabic.replace(/^سُورَةُ\s+/, '')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResult.ayahHits.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? 'সম্পর্কিত আয়াতসমূহ' : 'Matching Ayahs'}
                  </h3>
                  {searchResult.ayahHits.map((hit) => (
                    <SurfaceCard key={hit.globalNumber} className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--brand-primary)]">
                          {locale === 'bn' ? hit.surahNameBn : hit.surahNameEn} ({hit.surahNumber}:
                          {hit.numberInSurah})
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openSurah(hit.surahNumber, hit.numberInSurah)}
                        >
                          {locale === 'bn' ? 'সূরায় খুলুন' : 'Open in Surah'}
                        </Button>
                      </div>
                      <p dir="rtl" lang="ar" className="font-arabic-quran text-right text-2xl text-[var(--text-main)]">
                        {hit.arabicUthmani}
                      </p>
                      <p className="border-t border-[var(--border-subtle)] pt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {hit.translationText}
                      </p>
                    </SurfaceCard>
                  ))}
                </div>
              ) : (
                searchResult.matchedSurahs.length === 0 && (
                  <StateCard
                    variant="empty"
                    title={locale === 'bn' ? 'কোনো ফলাফল পাওয়া যায়নি' : 'No matches found'}
                    body={
                      locale === 'bn'
                        ? 'অন্য শব্দ অথবা সূরা:আয়াত ফরম্যাটে (যেমন ২:২৫৫) খুঁজে দেখুন।'
                        : 'Try another keyword or an exact Surah:Ayah reference such as 2:255.'
                    }
                  />
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

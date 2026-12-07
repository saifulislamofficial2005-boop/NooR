import React, { useMemo, useState } from 'react';
import { BookMarked, Check, Copy, RefreshCw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getDailyFeaturedHadith,
  HADITH_BOOKS,
  HADITH_TOPICS,
  VERIFIED_HADITHS,
  type HadithBook,
  type HadithTopic,
} from '../shared/hadithData';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, StateCard, SurfaceCard } from '../components/ui/Primitives';

export function HadithView() {
  const { locale, state, navigate, toggleDailyIbadahFlag, pushToast } = useApp();
  const [book, setBook] = useState<HadithBook | 'all'>('all');
  const [topic, setTopic] = useState<HadithTopic | 'all'>('all');
  const [query, setQuery] = useState('');
  const [dailyOffset, setDailyOffset] = useState(0);

  const today = getTodayDateKey();
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const featuredHadith = useMemo(() => {
    const base = getDailyFeaturedHadith(new Date());
    const baseIdx = VERIFIED_HADITHS.findIndex((h) => h.id === base.id);
    const idx = (Math.max(0, baseIdx) + dailyOffset) % VERIFIED_HADITHS.length;
    return VERIFIED_HADITHS[idx];
  }, [dailyOffset]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_HADITHS.filter((item) => {
      if (book !== 'all' && item.book !== book) return false;
      if (topic !== 'all' && item.topic !== topic) return false;
      if (!q) return true;
      return (
        item.arabic.includes(q) ||
        item.translationBn.toLowerCase().includes(q) ||
        item.translationEn.toLowerCase().includes(q) ||
        item.sourceBn.toLowerCase().includes(q) ||
        item.sourceEn.toLowerCase().includes(q) ||
        item.narratorBn.toLowerCase().includes(q) ||
        item.narratorEn.toLowerCase().includes(q)
      );
    });
  }, [book, topic, query]);

  const copyHadith = async (item: (typeof VERIFIED_HADITHS)[number]) => {
    const text = `${item.arabic}\n\n${
      locale === 'bn' ? item.translationBn : item.translationEn
    }\n— ${locale === 'bn' ? item.narratorBn : item.narratorEn} (${
      locale === 'bn' ? item.sourceBn : item.sourceEn
    })`;
    try {
      await navigator.clipboard.writeText(text);
      pushToast(locale === 'bn' ? 'হাদিসটি কপি করা হয়েছে।' : 'Hadith copied to clipboard.', 'success');
    } catch {
      pushToast(locale === 'bn' ? 'কপি করা যায়নি।' : 'Could not copy.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'সিহাহ সিত্তাহ ও সহীহ হাদিস সংকলন' : 'Sihah Sittah & Authentic Hadith'}
        subtitle={
          locale === 'bn'
            ? 'দাওরায়ে হাদিসের ৬টি মূল গ্রন্থ (বুখারী, মুসলিম, আবু দাউদ, তিরমিযী, নাসাঈ, ইবনে মাজাহ) ও রিয়াদুস সালিহীন থেকে বাছাইকৃত সহীহ হাদিস।'
            : 'Authentic hadiths across all six canonical Sihah Sittah collections and Riyad as-Salihin with Arabic text, translations, and references.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
        action={
          <Button
            variant={todayIbadah.hadithRead ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => toggleDailyIbadahFlag(today, 'hadithRead')}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>
              {todayIbadah.hadithRead
                ? locale === 'bn'
                  ? 'আজ হাদিস পড়া হয়েছে'
                  : 'Hadith Read Today'
                : locale === 'bn'
                ? 'আজ হাদিস পড়েছি'
                : 'Mark Read Today'}
            </span>
          </Button>
        }
      />

      {/* Daily Auto-Updating Hadith Spotlight */}
      <SurfaceCard className="space-y-3.5 bg-[var(--brand-soft)]/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[var(--brand-primary)]">
            {locale === 'bn'
              ? `আজকের নির্বাচিত হাদিস · ${featuredHadith.sourceBn}`
              : `Daily Hadith Spotlight · ${featuredHadith.sourceEn}`}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDailyOffset((prev) => prev + 1)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--brand-primary)] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'bn' ? 'পরের হাদিস' : 'Next Hadith'}</span>
            </button>
            <button
              type="button"
              onClick={() => void copyHadith(featuredHadith)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'bn' ? 'কপি' : 'Copy'}</span>
            </button>
          </div>
        </div>
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic-quran text-right text-2xl leading-[2.05] text-[var(--text-main)]"
        >
          {featuredHadith.arabic}
        </p>
        <p className="text-sm leading-relaxed text-[var(--text-main)]">
          {locale === 'bn' ? featuredHadith.translationBn : featuredHadith.translationEn}
        </p>
        <div className="text-xs text-[var(--text-muted)]">
          {locale === 'bn'
            ? `${featuredHadith.narratorBn} · ${featuredHadith.gradeBn}`
            : `${featuredHadith.narratorEn} · ${featuredHadith.gradeEn}`}
        </div>
      </SurfaceCard>

      {/* Search, Canonical Book Filter (Sihah Sittah) & Topic Filter */}
      <SurfaceCard className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === 'bn'
                ? 'হাদিস, বিষয় বা গ্রন্থের নাম লিখে খুঁজুন (যেমন: বুখারী, আবু দাউদ, তিরমিযী, নিয়ত)...'
                : 'Search hadith text, topic, or book (e.g., Bukhari, Abi Dawud, Tirmidhi, Quran)...'
            }
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>

        {/* Sihah Sittah Book Filter */}
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'হাদিস গ্রন্থ নির্বাচন (সিহাহ সিত্তাহ)' : 'Filter by Canonical Book'}
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Hadith books">
            {HADITH_BOOKS.map((b) => {
              const active = book === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBook(b.id)}
                  className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {locale === 'bn' ? b.labelBn : b.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Topic Filter */}
        <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {locale === 'bn' ? 'বিষয়ভিত্তিক বাছাই' : 'Filter by Topic'}
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Hadith topics">
            {HADITH_TOPICS.map((item) => {
              const active = topic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTopic(item.id)}
                  className={`min-h-[36px] rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)] border border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {locale === 'bn' ? item.labelBn : item.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      </SurfaceCard>

      {filtered.length === 0 ? (
        <StateCard
          variant="empty"
          title={locale === 'bn' ? 'কোনো হাদিস পাওয়া যায়নি' : 'No matching hadiths'}
          body={
            locale === 'bn'
              ? 'অন্য কোনো শব্দ দিয়ে খুঁজুন অথবা সব গ্রন্থ ও বিষয় নির্বাচন করুন।'
              : 'Try a different keyword or select all books and topics.'
          }
          actionLabel={locale === 'bn' ? 'সব হাদিস দেখুন' : 'Show All'}
          onAction={() => {
            setQuery('');
            setBook('all');
            setTopic('all');
          }}
        />
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-[var(--text-muted)] tabular-nums">
            {locale === 'bn'
              ? `মোট ${filtered.length}টি সহীহ হাদিস দেখানো হচ্ছে`
              : `Showing ${filtered.length} authentic hadiths`}
          </div>
          {filtered.map((item) => (
            <SurfaceCard key={item.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <div className="flex flex-wrap items-center gap-x-2">
                  <BookMarked className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                  <span className="font-semibold text-[var(--brand-primary)]">
                    {locale === 'bn' ? item.sourceBn : item.sourceEn}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[var(--status-success)]">
                    {locale === 'bn' ? item.gradeBn : item.gradeEn}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void copyHadith(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'কপি' : 'Copy'}</span>
                </button>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-quran text-right text-2xl leading-[2.1] text-[var(--text-main)]"
              >
                {item.arabic}
              </p>

              <div className="border-t border-[var(--border-subtle)] pt-3.5 space-y-2">
                <p className="text-sm leading-relaxed text-[var(--text-main)] sm:text-[15px]">
                  {locale === 'bn' ? item.translationBn : item.translationEn}
                </p>
                <div className="text-xs text-[var(--text-muted)]">
                  {locale === 'bn' ? `বর্ণনাকারী: ${item.narratorBn}` : `Narrated by ${item.narratorEn}`}
                </div>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}
    </div>
  );
}

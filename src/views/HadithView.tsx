import React, { useMemo, useState } from 'react';
import { BookMarked, Check, Copy, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  HADITH_TOPICS,
  VERIFIED_HADITHS,
  type HadithTopic,
} from '../shared/hadithData';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, StateCard, SurfaceCard } from '../components/ui/Primitives';

export function HadithView() {
  const { locale, state, navigate, toggleDailyIbadahFlag, pushToast } = useApp();
  const [topic, setTopic] = useState<HadithTopic | 'all'>('all');
  const [query, setQuery] = useState('');

  const today = getTodayDateKey();
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_HADITHS.filter((item) => {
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
  }, [topic, query]);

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
        title={locale === 'bn' ? 'সহীহ হাদিস সংকলন' : 'Authentic Hadith Collection'}
        subtitle={
          locale === 'bn'
            ? 'দৈনন্দিন জীবন, নামাজ, কোরআন ও উত্তম চরিত্রের বাছাইকৃত সহীহ হাদিস—মূল আরবি, বাংলা ও ইংরেজি অনুবাদ এবং সোর্সসহ।'
            : 'Selected authentic Sahih hadiths on faith, prayer, Quran, and character with Arabic text, translations, and references.'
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

      {/* Search & Topic Filter */}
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
                ? 'হাদিস, বিষয় বা গ্রন্থের নাম লিখে খুঁজুন (যেমন: বুখারী, নিয়ত, কোরআন)...'
                : 'Search hadith text, topic, or collection (e.g., Bukhari, prayer, Quran)...'
            }
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
          />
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
                className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
                }`}
              >
                {locale === 'bn' ? item.labelBn : item.labelEn}
              </button>
            );
          })}
        </div>
      </SurfaceCard>

      {filtered.length === 0 ? (
        <StateCard
          variant="empty"
          title={locale === 'bn' ? 'কোনো হাদিস পাওয়া যায়নি' : 'No matching hadiths'}
          body={
            locale === 'bn'
              ? 'অন্য কোনো শব্দ দিয়ে খুঁজুন অথবা সব বিষয় নির্বাচন করুন।'
              : 'Try a different keyword or select all topics.'
          }
          actionLabel={locale === 'bn' ? 'সব হাদিস দেখুন' : 'Show All'}
          onAction={() => {
            setQuery('');
            setTopic('all');
          }}
        />
      ) : (
        <div className="space-y-4">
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

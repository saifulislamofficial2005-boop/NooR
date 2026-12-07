import React, { useMemo, useState } from 'react';
import { Check, Copy, HeartHandshake, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DUA_CATEGORIES,
  VERIFIED_DUAS,
  type DuaCategory,
} from '../shared/duaData';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function DuaView() {
  const { locale, state, navigate, toggleDailyIbadahFlag, incrementTasbih, pushToast } = useApp();
  const [category, setCategory] = useState<DuaCategory | 'all'>('all');
  const [counts, setCounts] = useState<Record<string, number>>({});

  const today = getTodayDateKey();
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const filtered = useMemo(
    () =>
      category === 'all'
        ? VERIFIED_DUAS
        : VERIFIED_DUAS.filter((item) => item.category === category),
    [category]
  );

  const tapDuaCounter = (id: string, target: number) => {
    setCounts((prev) => {
      const next = (prev[id] ?? 0) + 1;
      return { ...prev, [id]: next };
    });
    incrementTasbih(today, 1);
    const current = (counts[id] ?? 0) + 1;
    if (current === target) {
      pushToast(
        locale === 'bn' ? 'মাশাআল্লাহ! নির্ধারিত সংখ্যা পূর্ণ হয়েছে।' : 'MashaAllah! Target count completed.',
        'success'
      );
    }
  };

  const copyDua = async (dua: (typeof VERIFIED_DUAS)[number]) => {
    const text = `${locale === 'bn' ? dua.titleBn : dua.titleEn}\n${dua.arabic}\n${
      locale === 'bn' ? `${dua.pronunciationBn}\n${dua.meaningBn}` : dua.meaningEn
    }\n(${locale === 'bn' ? dua.sourceBn : dua.sourceEn})`;
    try {
      await navigator.clipboard.writeText(text);
      pushToast(locale === 'bn' ? 'দোয়াটি কপি করা হয়েছে।' : 'Dua copied to clipboard.', 'success');
    } catch {
      pushToast(locale === 'bn' ? 'কপি করা যায়নি।' : 'Could not copy.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'দোয়া, সকাল-সন্ধ্যার যিকির ও মাসনুন আমল' : 'Duas & Morning-Evening Adhkar'}
        subtitle={
          locale === 'bn'
            ? 'কোরআন ও সহীহ হাদিসে বর্ণিত প্রতিদিনের জরুরি দোয়া—আরবি, বাংলা উচ্চারণ, অর্থ ও জপ কাউন্টারসহ।'
            : 'Authentic prophetic duas and daily adhkar with Arabic text, meanings, references, and tap counters.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
        action={
          <Button
            variant={todayIbadah.zikrDone ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => toggleDailyIbadahFlag(today, 'zikrDone')}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>
              {todayIbadah.zikrDone
                ? locale === 'bn'
                  ? 'আজ যিকির সম্পন্ন'
                  : 'Adhkar Done Today'
                : locale === 'bn'
                ? 'যিকির সম্পন্ন চিহ্নিত করুন'
                : 'Mark Adhkar Done'}
            </span>
          </Button>
        }
      />

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Dua categories">
        {DUA_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat.id)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              {locale === 'bn' ? cat.labelBn : cat.labelEn}
            </button>
          );
        })}
      </div>

      {/* Dua Cards */}
      <div className="space-y-4">
        {filtered.map((dua) => {
          const count = counts[dua.id] ?? 0;
          const completed = count >= dua.recommendedCount;
          return (
            <SurfaceCard key={dua.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)]">
                    <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === 'bn' ? dua.sourceBn : dua.sourceEn}</span>
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? dua.titleBn : dua.titleEn}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => void copyDua(dua)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'bn' ? 'কপি' : 'Copy'}</span>
                </button>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-4 text-right text-2xl leading-[2.1] text-[var(--text-main)]"
              >
                {dua.arabic}
              </p>

              <div className="space-y-2 text-sm">
                {locale === 'bn' && (
                  <p className="font-medium text-[var(--text-main)]">
                    <span className="text-[var(--text-muted)]">উচ্চারণ: </span>
                    {dua.pronunciationBn}
                  </p>
                )}
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'bn' ? dua.meaningBn : dua.meaningEn}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => tapDuaCounter(dua.id, dua.recommendedCount)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      completed
                        ? 'bg-[var(--status-success)] text-white'
                        : 'bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-dark)]'
                    }`}
                  >
                    {completed && <Check className="h-4 w-4" aria-hidden="true" />}
                    <span>
                      {locale === 'bn'
                        ? `পড়েছি: ${count} / ${dua.recommendedCount} বার`
                        : `Recited: ${count} / ${dua.recommendedCount}`}
                    </span>
                  </button>

                  {count > 0 && (
                    <button
                      type="button"
                      onClick={() => setCounts((prev) => ({ ...prev, [dua.id]: 0 }))}
                      aria-label={locale === 'bn' ? 'রিসেট' : 'Reset'}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <span className="text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? `সুন্নাহ সংখ্যা: ${dua.recommendedCount} বার`
                    : `Recommended: ${dua.recommendedCount}x`}
                </span>
              </div>
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}

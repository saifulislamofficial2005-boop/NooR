import React, { useMemo, useState } from 'react';
import { Copy, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASMA_UL_HUSNA } from '../shared/asmaUlHusnaData';
import { toBengaliDigits } from '../shared/prayerTimes';
import { PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function AsmaUlHusnaView() {
  const { locale, navigate, pushToast } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ASMA_UL_HUSNA;
    return ASMA_UL_HUSNA.filter(
      (item) =>
        item.arabic.includes(q) ||
        item.bnName.toLowerCase().includes(q) ||
        item.enName.toLowerCase().includes(q) ||
        item.meaningBn.toLowerCase().includes(q) ||
        item.meaningEn.toLowerCase().includes(q) ||
        String(item.number) === q
    );
  }, [query]);

  const copyName = async (arabic: string, name: string, meaning: string) => {
    try {
      await navigator.clipboard.writeText(`${arabic} — ${name} (${meaning})`);
      pushToast(locale === 'bn' ? 'কপি করা হয়েছে।' : 'Copied to clipboard.', 'success');
    } catch {
      pushToast(locale === 'bn' ? 'কপি করা যায়নি।' : 'Could not copy.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'আল্লাহর ৯৯ নাম (আসমাউল হুসনা)' : '99 Names of Allah (Asma-ul-Husna)'}
        subtitle={
          locale === 'bn'
            ? 'আরবি, বাংলা উচ্চারণ ও অর্থসহ মহান আল্লাহর ৯৯টি সুন্দর নাম।'
            : 'Reflect on the 99 Beautiful Names of Allah with Arabic calligraphy and meanings.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'সকল সেবা' : 'All Tools'}
      />

      <SurfaceCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
          <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
          <span>
            {locale === 'bn'
              ? 'সহীহ বুখারী ও মুসলিম: আল্লাহর নিরানব্বইটি নাম রয়েছে; যে ব্যক্তি এগুলো মুখস্থ করবে ও অন্তরে ধারণ করবে, সে জান্নাতে প্রবেশ করবে।'
              : 'Sahih al-Bukhari & Muslim: Allah has ninety-nine Names; whoever preserves and lives by them shall enter Paradise.'}
          </span>
        </div>

        <div className="relative w-full shrink-0 sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === 'bn' ? 'নাম বা অর্থ খুঁজুন...' : 'Search name or meaning...'}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.number}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--brand-primary)]/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-[var(--brand-soft)] px-2 text-xs font-bold text-[var(--brand-primary)] tabular-nums">
                {locale === 'bn' ? toBengaliDigits(item.number) : item.number}
              </span>
              <button
                type="button"
                onClick={() =>
                  void copyName(
                    item.arabic,
                    locale === 'bn' ? item.bnName : item.enName,
                    locale === 'bn' ? item.meaningBn : item.meaningEn
                  )
                }
                aria-label={locale === 'bn' ? 'কপি করুন' : 'Copy'}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="my-3 text-center">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-quran text-3xl leading-relaxed text-[var(--text-main)]"
              >
                {item.arabic}
              </p>
              <h2 className="mt-1 text-base font-bold text-[var(--brand-primary)]">
                {locale === 'bn' ? item.bnName : item.enName}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {locale === 'bn' ? item.meaningBn : item.meaningEn}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
